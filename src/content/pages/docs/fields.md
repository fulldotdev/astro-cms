---
type: docs
title: "Astro Content Collections schemas and editable fields"
description: "Use Zod to set text limits, protect read-only fields and offer image choices. See which Markdown and JSON values you can edit on an Astro page."
label: Fields and images
group: Setup
order: 2
---

## How the editor finds a field

On a local `?edit` page, Fulldev CMS follows entries from `getEntry`, `getCollection` and `getEntries`. The collection supplies the schema. Astro supplies the source file. Each directly rendered value keeps its connection to the entry, even if another entry uses the same words.

Use the built-in `glob()` loader with one Markdown or JSON file per entry under `src/content/` or `content/`. Define the schema in your site's content config. On save, the editor checks the original value and runs the proposed entry through the schema, including custom validation.

## Edit Markdown frontmatter and nested JSON fields

Render an existing single-line string as the only text inside an element. It can come from an object or an item in an array.

```astro
<h1>{shop.data.title}</h1>
<p>{shop.data.hours.saturday}</p>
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

## What stays in your project

This version edits existing plain text and approved image paths. Use your usual tools for Markdown bodies, rich text, adding or reordering entries, uploads, `picture`, `srcset`, Astro's optimized images and remote loaders. Keep routing, styling and other program logic separate from the text visitors read.
