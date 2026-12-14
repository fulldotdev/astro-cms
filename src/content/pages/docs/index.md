---
type: docs
title: "Add Fulldev CMS to an Astro site"
description: "Read your existing Content Collections schema and edit a page in place with one Astro integration."
label: Get started
group: Setup
order: 1
---

## Install the private preview

Use an Astro 7 project with a local [Content Collection](https://docs.astro.build/en/guides/content-collections/), a Zod schema and a page that renders one of its entries. If you have those, keep your current components and content files.

This preview requires access to the private Fulldev CMS repository. With Node 24 and [Vite+](https://viteplus.dev/), run `vp install --frozen-lockfile` and `vp exec tsc -p editor` from that repository. In your site's directory, run `vp add file:../astro-cms/editor`, adjusting the path to your checkout. The package is not on npm yet.

## Add one integration

In `astro.config.mjs`, add `cms()` alongside your existing integrations.

```ts
import { defineConfig } from "astro/config"
import cms from "@fulldotdev/cms/astro"

export default defineConfig({
  integrations: [cms()],
})
```

## Edit an existing page

1. Start `astro dev` locally. Open the page on localhost and append `?edit` to the URL, for example `http://localhost:4321/workshop/?edit`.
2. Click an outlined heading. Type a new title and choose **Save changes**. The integration checks the complete entry against your Astro schema.
3. Check the change in Git. For a Markdown page, only the frontmatter value should change. Open the page without `?edit` to see your work.

Astro refreshes the page after a local save. Wait for **Saved locally** on the refreshed page before starting another edit. **Reset** restores the entry before you save. After a local save, use your usual Git workflow to review or undo it. Finish one entry before starting another. The production build includes no editor or local write route.

## Try it with a new collection

For a minimal example, add this collection in `src/content.config.ts`.

```ts
import { defineCollection } from "astro:content"
import { glob } from "astro/loaders"
import { z } from "astro/zod"

export const collections = {
  shops: defineCollection({
    loader: glob({ base: "src/content/shops", pattern: "*.md" }),
    schema: z.object({
      title: z.string().min(1).max(80),
      description: z.string().min(1).max(240),
    }),
  }),
}
```

Save the workshop as `src/content/shops/workshop.md`.

```md
---
title: Saturday pickup
description: Collect your bike at the workshop between 10 am and 4 pm.
---

Bring your booking confirmation.
```

Render the entry in `src/pages/workshop.astro`.

```astro
---
import { getEntry } from "astro:content"

const shop = await getEntry("shops", "workshop")
if (!shop) throw new Error("Missing workshop")
---

<html lang="en">
  <head><title>{shop.data.title}</title></head>
  <body>
    <h1>{shop.data.title}</h1>
    <p>{shop.data.description}</p>
  </body>
</html>
```

Open `/workshop/?edit`. The heading and description are editable. The [homepage demo](/#editor) shows the same idea with an image and a temporary draft that stays in your tab.
