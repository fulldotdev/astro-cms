---
type: docs
title: "Save a draft branch on GitHub"
description: "Connect an authenticated server route. A save creates a commit on a new branch and returns a comparison link."
label: GitHub drafts
group: Publishing
order: 3
---

## Who can save

Each editor in this example needs a GitHub account with write access to the site repository. They review the diff and open a pull request on GitHub. For a team that wants someone else to operate that workflow, see [managed editing](/docs/hosting/).

Use Node 24 with an [Astro server adapter](https://docs.astro.build/en/guides/on-demand-rendering/). The editor uses your site's login. It does not provide sign-in.

1. Install your GitHub App on the site repository with **Contents** read and write.
2. Follow [GitHub's web application flow](https://docs.github.com/en/apps/creating-github-apps/authenticating-with-a-github-app/generating-a-user-access-token-for-a-github-app). Verify the returned state, exchange the code on the server and keep the user access token in a server-side session. Refresh it before it expires.
3. In [Astro middleware](https://docs.astro.build/en/guides/middleware/), look up the session on every request. Set `locals.editor` to `null` or an object with `githubToken: string` and `canEditWorkshop: boolean`. Declare that type in `App.Locals`. Decide access to this entry on the server. Never pass the session or token to a client script.

## Protect the editing page

In `src/pages/edit.astro`, put this in the [starter page](/docs/) frontmatter before reading the entry. Keep the public page static and free of editing controls.

```ts
export const prerender = false
if (!Astro.locals.editor?.canEditWorkshop) {
  return new Response(null, { status: 403, headers: { "Cache-Control": "no-store" } })
}
Astro.response.headers.set("Cache-Control", "private, no-store")
```

## Connect the save route

The two examples below include the [image field](/docs/fields/). For a text-only page, remove the `image` line in `fields` and the `images` line in `edit`. The server requires exactly the marked fields, including unchanged ones.

In `src/pages/api/draft.ts`, replace the example origin and repository. Check the session again, even if the editing page already checked it.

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
    fields: {
      title: 80,
      description: 240,
      image: ["/city-bike.svg", "/touring-bike.svg"],
    },
    onGitHubError: ({ operation, status }) => {
      console.error("GitHub draft failed", operation, status)
    },
    authorize: async () => {
      const user = locals.editor
      return user?.canEditWorkshop ? user.githubToken : null
    },
  })
```

The server chooses the repository, base, path and allowed fields. Use an existing JSON file under `src/content/`. Use letters, digits, underscores or hyphens for folder names and file stems. Configure the exact preview origin without a trailing slash. If your host adds a trailing slash to API routes, call `save(draft, "/api/draft/")` directly. A redirect is rejected.

## Save from the page

Replace the starter's `<pre>` and script with this button, status, link and script. The link keeps pointing to the last saved branch while you work on the next change.

```astro
<button type="button" id="save" disabled>Save draft</button>
<p role="status" id="status"></p>
<a id="compare" hidden>Review last draft on GitHub</a>
<script>
  import { edit, save, type Draft } from "@fulldotdev/cms"
  const button = document.querySelector<HTMLButtonElement>("#save")!
  const link = document.querySelector<HTMLAnchorElement>("#compare")!
  const status = document.querySelector("#status")!
  let draft: Draft
  let saved: Draft | undefined
  let pending = false

  function update(error?: string) {
    const matches = (values: Draft["after"]) => Object.keys(draft.after)
      .every(key => draft.after[key] === values[key])
    const original = matches(draft.before)
    const current = saved && matches(saved.after)
    const { title, description } = draft.after
    const invalid = !title || title.length > 80
      ? "Use 1 to 80 characters for the title."
      : !description || description.length > 240
      ? "Use 1 to 240 characters for the description." : ""
    button.disabled = pending || original || !!current || !!invalid
    status.textContent = error || invalid || (pending ? "Saving…"
      : current ? "Draft saved."
      : original ? (saved ? "Showing the original page." : "")
      : "Unsaved changes.")
  }

  edit(document.querySelector<HTMLElement>("#shop")!, {
    images: { image: ["/city-bike.svg", "/touring-bike.svg"] },
    onChange(value) {
      draft = value
      update()
    },
  })
  button.onclick = async () => {
    const sent = draft
    pending = true
    update()
    let message: string | undefined
    try {
      const result = await save(sent)
      saved = sent
      link.href = result.compare
      link.hidden = false
    } catch (error) {
      message = error instanceof Error ? error.message : "Save failed."
    } finally {
      pending = false
      update(message)
    }
  }
</script>
```

## Review and publish

Follow **Review last draft on GitHub** and check the file diff. Open a pull request to request a deploy preview and run your project's checks. Only merge the reviewed branch when the site is ready. Each save starts a separate proposal from the configured base. Keep the comparison links you need. Close superseded pull requests and remove their draft branches in GitHub when your team is finished with them.

A conflict means a field changed on the base since the page was built. Preserve your text, reload the latest preview and reapply the edit. [See how to recover a published change](/docs/publishing/).

## More than one entry

Use `src/pages/api/draft/[id].ts` and call `save(draft, "/api/draft/workshop")`. Add `editableIds: string[]` to the server-side session type and populate it with the entries this user may edit. Destructure `params` alongside `request` and `locals`. Inside `POST`, check access before looking up the file.

```ts
const id = params.id
const user = locals.editor
const headers = { "Cache-Control": "no-store" }
if (!id || !user?.editableIds.includes(id)) {
  return new Response(null, { status: 403, headers })
}
const entries = new Map([
  ["workshop", "src/content/shops/workshop.json"],
  ["store", "src/content/shops/store.json"],
])
const path = entries.get(id)
if (!path) return new Response(null, { status: 404, headers })
```

Pass `path` and `authorize: async () => user.githubToken` to `createDraft` after this check. Use the same entry permission check on the editing page. Use a separate field list for entries with a different schema.
