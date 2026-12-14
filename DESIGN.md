# Design

The design decisions of this site. Tokens and their values live in `src/styles/global.css`; this file says which ones exist, why, and what the lint allows. A new site starts from the template's version below and replaces it with its own decisions.

## Style

Fulldev UI in the `base-vega` style with its base theme: neutral greys, the `lucide` icons and Geist. The template keeps this default so installed components look as on [ui.full.dev](https://ui.full.dev) without edits. A site sets its brand through the tokens, or applies the closest shadcn preset with `apply <preset> --only theme`, and records the preset or style here with the reason.

## Tokens

The standard shadcn names in `:root` (light) and `.dark`, mapped to Tailwind in `@theme inline`. Components and pages use them through classes such as `bg-primary` or `text-muted-foreground`, never raw palette colours or hex values. A token the standard names lack gets the site's prefix, such as `--acme-header-height`, and a line here with its role. Fulldev UI reads `--container`, `--gutter` and `--section-padding` for page width, side gutter and section spacing; the template keeps their defaults.

The base theme's primary is blue in light and orange in dark. A site sets its own primary in both.

## Type, radius, elevation and focus

- **Type.** Geist and Geist Mono, configured in `astro.config.ts` and loaded in `src/layouts/base.astro`; headings use `--font-heading`, which follows the sans font. Sizes come from the Fulldev UI components and Tailwind's scale.
- **Radius.** One `--radius` (0.625rem). The scale from `rounded-sm` to `rounded-4xl` derives from it by multipliers, as in Fulldev UI, so changing `--radius` rounds every component alike.
- **Elevation.** Surfaces separate by `border` and the background tokens. The `--shadow-*` tokens are the base's soft shadows, used by the components that float, such as the header and section variants.
- **Focus.** Outlines use the `ring` colour at half strength (`outline-ring/50`), and components add a `ring-ring/50` focus ring. Keep a visible focus state on anything interactive.

## Header and motion

- **Header.** Menus with sub pages open as a mega menu as on [full.dev](https://full.dev), with Fulldev UI's `navigation-menu`: a card per link with an icon and the page's meta description. Load its script on wide screens only.
- **Motion.** Motion follows the pointer or the scroll: buttons change colour, cards lift, arrows nudge, a logo band runs. No reveal on scroll, which feels slow and lowers contrast while Scan measures, and no lifting buttons. All of it stops for reduced motion.

## Share images

An indexed page without `seo.image` gets a generated 1200 by 630 JPEG of its hero inside a browser window. The page is laid out at 1680 pixels wide; the window sits 80 pixels from the sides and 64 pixels from the top, with an 18 pixel corner and a 30 pixel bar with three dots. The frame uses the page's background, card and border tokens. Mark a specific hero with `data-og`; otherwise the section containing the main heading is used. A site's own `seo.image` takes precedence. Generated images stay out of source control.

## Lint

`vp run check` runs these `@shadcn/lint` rules on the `.astro` files of site code, outside `src/components/ui` and `src/components/blocks`: theme colours only (`no-raw-colors`), scale values only (`no-arbitrary-values`), classes instead of style attributes and `<style>` blocks (`no-inline-styles`), static class strings on components (`require-static-classes`), and only layout and spacing classes on Fulldev UI components and blocks (`no-restyle`).

## Approved exceptions

Each exception is also in `eslint.site.js`, the site's own part of the ESLint config, with its file and reason.

- `src/components/elements/contact-form.astro`: `rounded-xl` and `border` on `Form`. Form is a plain `<form>` without a look of its own; the contact form frames it as a bordered panel. The lint cannot tell Astro components apart by name, so the exception holds for every component in that file.

## Library gaps

Installed Fulldev UI items stay unchanged. When a site must edit one before the fix is released in `fulldotdev/ui`, list the file, the change and the reason here, and undo it with the next update. The template edits none.

## Fulldev CMS

Use the blue Fulldev logo, Geist and the shared documentation layout. The homepage puts the editable example beside its explanation. Keep focus rings and dashed outlines visible on editable text. The illustration is local, with the same description in both colorways. The demo downloads JSON and never asks for account access. Guides use a searchable sidebar and a single reading column.
