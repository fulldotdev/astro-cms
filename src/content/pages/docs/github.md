---
type: docs
title: "Save a draft branch on GitHub"
description: "Connect an authenticated server route. A save creates a commit on a new branch and returns a comparison link."
label: GitHub drafts
order: 3
---

## Connect your server

Use a Node 24 server route with a matching [Astro adapter](https://docs.astro.build/en/guides/on-demand-rendering/), or a same-origin function. Keep the editor behind your sign-in. Your session must verify who may edit this particular entry and supply that user’s GitHub token. The signed-in user must have access to review the repository and create pull requests. A GitHub App needs **Contents** read and write on the chosen repository. Keep the token on the server.

In `src/pages/api/draft.ts`, replace the example origin and repository. Supply `locals.editor` from your own authenticated middleware and declare its type in `App.Locals`. If a session is missing or unauthorized, return `null`.

```ts
import type { APIRoute } from "astro"
import { createDraft } from "@fulldotdev/cms/github"

export const prerender = false
export const POST: APIRoute = ({ request, locals }) =>
  createDraft(request, {
    origin: "https://preview.example.com",
    repository: "owner/shop",
    base: "main",
    path: "src/content/shops/workshop.json",
    fields: { title: 80, description: 240 },
    authorize: async () => {
      const user = locals.editor
      return user?.canEditWorkshop ? user.githubToken : null
    },
  })
```

The server chooses the repository, base, path and allowed fields. Use an existing JSON file under `src/content/`. Use letters, digits, underscores or hyphens for folder names and file stems. Keep these values outside the request body. Configure the exact preview origin, without a trailing slash. If your host adds a trailing slash to API routes, call `save(draft, "/api/draft/")` directly. A redirect is rejected.

## Save from the page

Replace the script in [Get started](/docs/) with this button, status and script. The GitHub route requires all marked fields, including unchanged ones.

```astro
<button type="button" id="save" disabled>Save draft</button>
<p role="status" id="status"></p>
<a id="compare" hidden>Review on GitHub</a>
<script>
  import { edit, save, type Draft } from "@fulldotdev/cms"
  const button = document.querySelector<HTMLButtonElement>("#save")!
  const link = document.querySelector<HTMLAnchorElement>("#compare")!
  const status = document.querySelector("#status")!
  let draft: Draft
  let pending = false
  const unchanged = (value: Draft) => Object.keys(value.after)
    .every(key => value.after[key] === value.before[key])
  edit(document.querySelector<HTMLElement>("#shop")!, {
    onChange(value) {
      draft = value
      link.hidden = true
      button.disabled = pending || unchanged(value)
    },
  })
  button.onclick = async () => {
    pending = true
    button.disabled = true
    status.textContent = "Saving…"
    const sent = draft
    try {
      const result = await save(sent)
      link.href = result.compare
      link.hidden = false
      status.textContent = sent === draft ? "Draft saved." : "Earlier draft saved. Your latest changes are local."
    } catch (error) {
      status.textContent = error instanceof Error ? error.message : "Save failed."
    } finally {
      pending = false
      button.disabled = unchanged(draft) || (!link.hidden && sent === draft)
    }
  }
</script>
```

## Review and publish

Follow **Review on GitHub** and check the file diff. Open a pull request to request a deploy preview and run your project’s checks. Only merge the reviewed branch when the site is ready. Each save starts a separate proposal from the configured base.

A conflict means a field changed on the base since the page was built. Preserve your text, reload the latest preview and reapply the edit. [See how to recover a published change](/docs/publishing/).
