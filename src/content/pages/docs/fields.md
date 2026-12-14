---
type: docs
title: "Fields and images in Astro collections"
description: "Use your Zod schema to set text limits, protect read-only fields and offer a choice of images."
label: Fields and images
group: Setup
order: 2
---

## How the editor finds a field

Use `glob()` with one Markdown or JSON file per entry under `src/content/` or `content/`. On a local `?edit` page, the editor traces values from `getEntry`, `getCollection` and `getEntries` back to that file.

## Make text editable

Render a single-line string from Markdown frontmatter or JSON on its own. Nested objects and arrays work too.

```astro
<h1>{shop.data.title}</h1>
<p>{shop.data.description}</p>
```

Set text limits in Zod, for example `z.string().min(1).max(80)`. For text you want to keep fixed, use `z.string().readonly()`. The editor uses the first matching element for each field. It skips links, buttons, identifiers, formatted text and headings that mix multiple values. If a heading contains an icon, put the text in a separate `span`.

## Dynamic routes

In `getStaticPaths()`, pass the entry as `props: { entry }` or `props: entry`. Read `entry.data.title` or `Astro.props.data.title` in the page template. If you extract the title into a separate string while building paths, Astro caches that string and the editor cannot trace it back to its field.

During an edit, the integration tracks the source of display text. Read these values while rendering each page. Avoid storing rendered strings in a shared module cache. Use stable IDs, `reference()`, enums or read-only fields for lookups and comparisons. A default value missing from the source or a value changed by a schema transform stays read-only.

## Choose an image

Copy [city-bike.svg](/city-bike.svg) and [touring-bike.svg](/touring-bike.svg) to `public/`. In the [workshop example](/docs/), add one field to the shop schema.

```ts
image: z.enum(["/city-bike.svg", "/touring-bike.svg"]),
```

Add `image: /city-bike.svg` to the workshop frontmatter and render the image below the description.

```astro
<img src={shop.data.image} width="720" height="280" alt="Bicycle in side view" />
```

**Change image** cycles through the paths in the schema. Choose images that share an accurate description.

## Limits

The editor only changes existing values. Markdown bodies, rich text, uploads, optimized images, `picture`, `srcset` and remote loaders stay read-only.
