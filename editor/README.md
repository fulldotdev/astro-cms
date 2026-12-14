# Fulldev CMS

Inline editing for Astro 7 with local Content Collections. Add the integration to `astro.config.mjs`.

```ts
import { defineConfig } from "astro/config"
import cms from "@fulldotdev/cms/astro"

export default defineConfig({ integrations: [cms()] })
```

Run `astro dev` and open a page on localhost with `?edit`. Click an outlined heading, type and save. The editor checks the full entry against its schema and updates the file in your checkout. Review it with `git diff` and commit when ready.

[Get started](https://cms.full.dev/docs/) with an Astro site, or [configure GitHub drafts](https://cms.full.dev/docs/github/) to create a commit on a new branch. That option needs a server-side GitHub token. The dev server has no built-in sign-in.

## Use the editor in your own interface

For a single text field, pass a plain text element and an input callback. The returned function ends editing and restores the previous editable state.

```ts
import { inlineText } from "@fulldotdev/cms"

const stop = inlineText(heading, () => {
  draft.title = heading.textContent
})
heading.addEventListener("blur", stop, { once: true })
```

This browser API never saves by itself. The host chooses which fields a person can edit and handles persistence. For team sign-in, comments, previews and publishing, see the [Fulldev app](https://full.dev/en/apps/cms/).

MIT © Fulldev
