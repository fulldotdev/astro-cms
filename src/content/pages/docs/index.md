---
type: docs
title: "Add the editor to an Astro site"
description: "Make two fields editable on a preview page. Try a local change before connecting the site to GitHub."
label: Get started
group: Setup
order: 1
---

## Start with a collection

This preview uses a local package. You need access to the private Fulldev CMS repository, Node 24 and [Vite+](https://viteplus.dev/) for the `vp` command.

From the Fulldev CMS repository, run `vp install --frozen-lockfile` and `vp exec tsc -p editor`. In your Astro project, install the built folder with `npm install ../astro-cms/editor`, adjusting the path to your checkout. The package is not yet on npm.

Save this entry as `src/content/shops/workshop.json`.

```json
{
  "title": "Saturday pickup",
  "description": "Collect your bike at the workshop between 10 am and 4 pm.",
  "image": "/city-bike.svg"
}
```

In `src/content.config.ts`, add `shops` to your existing collections.

```ts
import { defineCollection } from "astro:content"
import { glob } from "astro/loaders"

const shops = defineCollection({
  loader: glob({ base: "./src/content/shops", pattern: "*.json" })
})
export const collections = { shops }
```

## Mark the text

Try this locally in `src/pages/edit.astro`. Leave the script off the public page. This example only edits the browser copy. Before deploying, [protect the editing page with your session](/docs/github/#protect-the-editing-page).

```astro
---
import { getEntry } from "astro:content"
const shop = await getEntry("shops", "workshop")
if (!shop) throw new Error("Missing workshop entry")
---
<article id="shop">
  <h1 data-cms="title">{shop.data.title}</h1>
  <p data-cms="description">{shop.data.description}</p>
</article>
<pre id="changes"></pre>
<script>
  import { edit } from "@fulldotdev/cms"
  edit(document.querySelector<HTMLElement>("#shop")!, {
    onChange({ after }) {
      document.querySelector("#changes")!.textContent =
        JSON.stringify(after, null, 2)
    }
  })
</script>
```

Run `npm run dev`, open `/edit` and edit the heading. The JSON should change immediately. Reloading restores the original file. Follow [GitHub drafts](/docs/github/) to save to a branch.

[Try the live example](/#editor) · [Astro Content Collections](https://docs.astro.build/en/guides/content-collections/)
