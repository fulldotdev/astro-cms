---
type: home
title: "An Astro CMS for inline editing"
description: "Click a heading to edit it on the page. Fulldev CMS reads your Astro Content Collections schema and saves changes to Markdown or JSON in your local repo."
buttons:
  - label: Get started
    href: /docs/
  - label: Compare hosting
    href: /docs/hosting/
seo:
  title: Astro CMS for inline editing | Fulldev
  description: "Edit Astro Content Collections directly on the page. Try the visual editor, use your existing schema and save locally or to a GitHub branch."
---

## Try the visual editor

Change “Saturday pickup” to “Sunday pickup” above, then select **Change image**. Both fields belong to the `workshop` entry in the `shops` collection. Its [Astro schema](/docs/fields/) limits the title to 80 characters and offers two images. **Save draft** keeps this example in your browser tab.

## Add the CMS to your Astro site

With the [private preview package](/docs/) installed, add one integration to your Astro config. Keep your existing components and Content Collections.

```ts
// astro.config.mjs
import { defineConfig } from "astro/config"
import cms from "@fulldotdev/cms/astro"

export default defineConfig({
  integrations: [cms()],
})
```

Run `astro dev` and open a page on localhost with `?edit`. Click an outlined field and type. The editor checks the full entry against its schema before saving. It supports text in Markdown frontmatter and JSON, including nested fields. The Markdown body stays untouched.

## Where do edits go?

**Save changes** writes to the file in your local repository. Review the change with `git diff` and commit it when you're ready. In [GitHub mode](/docs/github/), **Save draft** creates a commit on a separate branch for review.

For client teams, [the Fulldev app](https://full.dev/en/apps/cms/) provides individual accounts, a shared preview and checks before publication. [Compare local editing and the managed CMS](/docs/hosting/).
