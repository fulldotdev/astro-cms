---
type: home
title: "Edit Astro Content Collections on the page"
description: "Fulldev CMS is an Astro integration that reads your Content Collections and their schemas. Open a page with ?edit and change its entry where it appears."
buttons:
  - label: Get started
    href: /docs/
  - label: Compare hosting
    href: /docs/hosting/
seo:
  title: Inline editing for Astro Content Collections | Fulldev CMS
---

## Your schema sets the fields

The workshop comes from the `shops` collection. Its Astro schema sets the text limits and the available images. This demo shows the limits and lists your changes. **Save draft** keeps them in this tab. On your own site, the floating toolbar has **Reset** and **Save changes**. A local save updates the source entry.

## Add the integration

```ts
// astro.config.mjs
import { defineConfig } from "astro/config"
import cms from "@fulldotdev/cms/astro"

export default defineConfig({
  integrations: [cms()],
})
```

Run `astro dev`, open an existing page with `?edit` and click the text you want to change. Save changes to your local entry or [connect GitHub](/docs/github/) for review. [Get started with the private preview](/docs/).
