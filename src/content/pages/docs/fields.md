---
type: docs
title: "Choose editable fields and images"
description: "Keep the layout in your components. Select the text and image choices that belong to an editor."
label: Fields and images
group: Setup
order: 2
---

## Text

Put `data-cms="title"` on the element that contains the text only. If your heading includes an icon, wrap just the text in a span. Use each field name once per editor. Use a single line of plain text without surrounding whitespace. Keep the original value intact when rendering it. The editor preserves nonbreaking spaces in unchanged text and converts line breaks in pasted text to spaces.

## Images

Copy [city-bike.svg](/city-bike.svg) and [touring-bike.svg](/touring-bike.svg) into `public/`, or supply two approved images with those names. In the [starter example](/docs/), add this inside the article.

```astro
<img data-cms="image" src={shop.data.image}
  width="720" height="280" style="max-width: 100%; height: auto"
  alt="Side view of a city bicycle" />
```

Pass the choices alongside `onChange` in the options to `edit`.

```ts
images: { image: ["/city-bike.svg", "/touring-bike.svg"] },
```

Add the same list as `image` in the server’s `fields` object. Use at least two distinct paths and choose images with the same meaning so the alt text stays accurate. The editor adds a **Change image** button. Style it with `[data-cms-change]`. It cycles through existing files. Use a plain `img` on this route. Uploads, `srcset` and `picture` are outside this first version.

## Keep the rest of the entry intact

Only top-level strings in one JSON entry are editable. A nested FAQ list can still render through a [Fulldev UI FAQ block](https://ui.full.dev/blocks/faqs/). Changing the title leaves that list in the file. Markdown bodies and rich text need a separate editor.

Call `reset()` on the object returned by `edit` to restore the initial values. Call `destroy()` before removing the editor from a page.
