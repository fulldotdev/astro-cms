---
type: home
title: "Edit Astro content in place"
description: "Fulldev CMS uses your existing Content Collections schema. Save to Markdown or JSON, then commit when you’re ready."
start:
  label: Get started
  href: /docs/
hint: "Edit this title and intro. Nothing is saved."
clips:
  - label: Browser demo
    description: "Change a heading on this guide. Exit restores the original."
    src: /videos/try-editor.mp4
    poster: /videos/try-editor.webp
    link:
      label: Open the guide
      href: /docs/fields/#editor
  - label: Local save
    description: "With astro dev running, save the new title directly to src/content/pages/docs/fields.md."
    src: /videos/save-locally.mp4
    poster: /videos/save-locally.webp
    link:
      label: Set up local editing
      href: /docs/#edit-an-existing-page
seo:
  title: Astro CMS for inline editing | Fulldev
  description: "Edit Astro Content Collections directly on the page. Try the visual editor, use your existing schema and save locally or to a GitHub branch."
---

## Add it to your Astro site

Install [Fulldev CMS](/docs/) and add one integration. Your pages, components and Content Collections stay as they are.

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
