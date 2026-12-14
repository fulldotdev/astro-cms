---
type: home
title: "An Astro CMS for inline editing"
description: "Edit Astro Content Collections directly on the page. Fulldev CMS reads your schema and saves changes to local Markdown or JSON files."
start:
  label: Get started
  href: /docs/
hint: "Edit the title and intro on this page. Nothing is saved."
clips:
  title: From page to Markdown
  description: "Try an edit here, then see how the same editor updates a file on a local Astro site."
  items:
    - label: Try here
      description: "Click Try the editor on any guide. Change the heading in place. Exit restores the original."
      src: /videos/try-editor.mp4
      poster: /videos/try-editor.webp
      file: Browser preview
      before: "Fields and images in Astro collections"
      after: "Text and images in Astro collections"
    - label: Save locally
      description: "With astro dev running, open the page with ?edit. Save changes writes the new title to the collection entry."
      src: /videos/save-locally.mp4
      poster: /videos/save-locally.webp
      file: src/content/pages/docs/fields.md
      before: 'title: "Fields and images in Astro collections"'
      after: 'title: "Text and images in Astro collections"'
seo:
  title: Astro CMS for inline editing | Fulldev
  description: "Edit Astro Content Collections directly on the page. Try the visual editor, use your existing schema and save locally or to a GitHub branch."
---

## Add it to your Astro site

Install the private preview and add one integration. Your pages, components and Content Collections stay as they are.

```ts
// astro.config.mjs
import { defineConfig } from "astro/config"
import cms from "@fulldotdev/cms/astro"

export default defineConfig({
  integrations: [cms()],
})
```

Run `astro dev` and add `?edit` to a page's URL. Your [collection schema](/docs/fields/) sets text limits and image choices. The editor stays out of production.

Commit locally when you're ready or [save a GitHub draft](/docs/github/). For team sign-in, shared previews and [editing with AI over MCP](/docs/hosting/#connect-your-ai), use [the Fulldev app](https://full.dev/en/apps/cms/).
