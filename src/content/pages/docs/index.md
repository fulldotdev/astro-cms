---
type: docs
title: "Edit Astro Content Collections inline"
description: "Add Fulldev CMS to Astro 7, edit a heading on localhost and see the change in your Markdown or JSON file."
label: Get started
group: Setup
order: 1
---

## Install the private preview

Already have a local [Astro Content Collection](https://docs.astro.build/en/guides/content-collections/) with a Zod schema and a `glob()` loader? Keep your files and components. Otherwise, use the [workshop example](#try-it-with-a-new-collection) below.

The package is private and not on npm yet. [Try the editor on this guide](#editor) without installing it. Edits disappear when you exit or reload. If you have the repository, use Node 24 and [Vite+](https://viteplus.dev/).

1. In the CMS checkout, run `vp install --frozen-lockfile` and `vp exec tsc -p editor`.
2. In your Astro project, run `vp add file:../astro-cms/editor`. Adjust the path to your checkout.

## Add the Astro CMS integration

In `astro.config.mjs`, add `cms()` alongside your existing integrations.

```ts
import { defineConfig } from "astro/config"
import cms from "@fulldotdev/cms/astro"

export default defineConfig({
  integrations: [cms()],
})
```

## Edit an existing page

1. Run `astro dev` and open a page on localhost with `?edit`, for example `http://localhost:4321/workshop/?edit`.
2. Click an outlined heading and type. Choose **Reset** to undo or **Save changes** to write the entry. Wait for **Saved locally** after Astro refreshes.
3. Run `git diff` to review the change. You decide when to commit and push.

Save one entry at a time. The editor checks the whole entry against your schema. To create a branch instead of writing to disk, [enable GitHub drafts](/docs/github/).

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

Open `/workshop/?edit`, change “Saturday” to “Sunday” and save. In `workshop.md` you'll see `title: "Sunday pickup"`. The booking reminder stays the same. Next, [add a choice of images](/docs/fields/#choose-an-image).

## If an edit fails

- **No outline or 403**. Restart `astro dev` and open the local HTTP address directly. Check that the [field is editable](/docs/fields/).
- **409**. Copy your edits before reloading. The source or session changed. For [GitHub drafts](/docs/github/), sync the entry with the base branch first.
- **413 or 422**. Keep the edit under 64 KiB. Check the full entry against the schema and use single-line values without YAML anchors or block scalars.
