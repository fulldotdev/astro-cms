---
type: home
title: "An Astro CMS for inline editing"
description: "Edit Astro Content Collections directly on the page. Fulldev CMS reads your schema and saves changes to local Markdown or JSON files."
buttons:
  - label: Get started
    href: /docs/
hint: "Try the browser demo. Change “Saturday” to “Sunday” in the title."
clips:
  title: See what changes in your repo
  description: "In the local editor, click Save changes to update your source file. Each recording shows one edit to the workshop’s Markdown."
  items:
    - label: Edit text
      description: "Change Saturday to Sunday and click Save changes. Astro reloads the page with the new title."
      src: /videos/edit-text.mp4
      poster: /videos/edit-text.webp
      file: src/content/shops/workshop.md
      before: "title: Saturday pickup"
      after: 'title: "Sunday pickup"'
    - label: Change image
      description: "Switch to the touring bike and save. The collection schema defines which images you can choose."
      src: /videos/change-image.mp4
      poster: /videos/change-image.webp
      file: src/content/shops/workshop.md
      before: "image: /city-bike.svg"
      after: 'image: "/touring-bike.svg"'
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

Commit locally when you're ready or [save a GitHub draft](/docs/github/). For team sign-in and shared previews, use [the Fulldev app](https://full.dev/en/apps/cms/).
