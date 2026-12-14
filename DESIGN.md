# Design

The design decisions of this site. Tokens and their values live in `src/styles/global.css`; this file says which ones exist, why, and what the lint allows. A new site starts from the template's version below and replaces it with its own decisions.

## Style

The docs of Fulldev CMS look like those of Fulldev UI at [ui.full.dev](https://ui.full.dev), so both read as one suite. Fulldev UI in the `base-vega` style with ui.full.dev's Fulldev preset: shadcn/ui's Stone neutrals, the large radius, the `lucide` icons and Geist with the full.dev alternates. Its product colour is shadcn/ui's Blue, the blue of the Fulldev CMS logo, where ui.full.dev has Orange.

## Tokens

The standard shadcn names in `:root` (light) and `.dark`, mapped to Tailwind in `@theme inline`. Components and pages use them through classes such as `bg-primary` or `text-muted-foreground`, never raw palette colours or hex values. A token the standard names lack gets the site's prefix, such as `--acme-header-height`, and a line here with its role. Fulldev UI reads `--container`, `--gutter` and `--section-padding` for page width, side gutter and section spacing; the template keeps their defaults.

Primary is Blue 700 in light and Blue 600 in dark, one step lighter so focus rings and the outlines of editable text keep their contrast on the dark page. Visitors switch between light and dark with the header's theme toggle; without a choice the site follows the system.

## Type, radius, elevation and focus

- **Type.** Geist 1.7.2 from ui.full.dev in `src/assets/fonts`, with the stylistic sets of the full.dev websites (ss02, ss03, ss06, ss08), and Geist Mono, configured in `astro.config.ts` and loaded in `src/layouts/base.astro`; headings use `--font-heading`, which follows the sans font. The logo's wordmark uses the Fulldev Wordmark font, as on ui.full.dev (`src/assets/fonts/WORDMARK.md`). Sizes come from the Fulldev UI components and Tailwind's scale.
- **Radius.** One `--radius` (0.875rem, the preset's large radius). The scale from `rounded-sm` to `rounded-4xl` derives from it by multipliers, as in Fulldev UI, so changing `--radius` rounds every component alike.
- **Elevation.** Surfaces separate by `border` and the background tokens. The `--shadow-*` tokens are the base's soft shadows, used by the components that float, such as the header and section variants.
- **Focus.** Outlines use the `ring` colour at half strength (`outline-ring/50`), and components add a `ring-ring/50` focus ring. Keep a visible focus state on anything interactive.

## Docs layout and motion

- **Chrome.** Keep the sticky header, docs navigation and search in step with [Fulldev UI](https://ui.full.dev/). The GitHub link shows the CMS repository's stars beside search and the theme toggle. On narrow phones the wordmark shortens to CMS to keep that link visible. Below `lg` the menu opens a drawer with the navigation and, on a guide, the docs navigation.
- **Search.** Finds each guide by its label and title, and each of its sections by name.
- **Guides.** A 16.5rem sidebar with the guides under the `group` of their frontmatter, then Fulldev UI's `doc-1` block: Copy Markdown, Open in, the table of contents and the managed CMS callout from `xl`, and pagination by label. Code blocks use Shiki's GitHub high-contrast light and GitHub dark default themes, with Doc1's copy button. Guides have no footer, as on ui.full.dev; the homepage and 404 keep the footer.
- **Motion.** Motion follows the pointer or the scroll: buttons change colour, cards lift, arrows nudge, a logo band runs. No reveal on scroll, which feels slow and lowers contrast while Scan measures, and no lifting buttons. All of it stops for reduced motion.

## Share images

An indexed page without `seo.image` gets a generated 1200 by 630 JPEG of its hero inside a browser window. The page is laid out at 1680 pixels wide; the window sits 80 pixels from the sides and 64 pixels from the top, with an 18 pixel corner and a 30 pixel bar with three dots. The frame uses the page's background, card and border tokens. Mark a specific hero with `data-og`; otherwise the section containing the main heading is used. A site's own `seo.image` takes precedence. Generated images stay out of source control.

## Lint

`vp run check` runs these `@shadcn/lint` rules on the `.astro` files of site code, outside `src/components/ui` and `src/components/blocks`: theme colours only (`no-raw-colors`), scale values only (`no-arbitrary-values`), classes instead of style attributes and `<style>` blocks (`no-inline-styles`), static class strings on components (`require-static-classes`), and only layout and spacing classes on Fulldev UI components and blocks (`no-restyle`).

## Approved exceptions

Each exception is also in `eslint.site.js`, the site's own part of the ESLint config, with its file and reason.

- The docs header, navigation and search keep the Fulldev UI guide styles for mobile safe areas, search controls, selected results and navigation type. The exact classes are listed in `eslint.site.js`.
- `src/layouts/base.astro` and `src/layouts/docs.astro` use the UI documentation’s 16.5rem scrollable sidebar and 18rem table of contents.
- `src/components/elements/contact-form.astro`: `rounded-xl` and `border` on `Form`. Form is a plain `<form>` without a look of its own; the contact form frames it as a bordered panel. The lint cannot tell Astro components apart by name, so the exception holds for every component in that file.

## Library gaps

Installed Fulldev UI items stay unchanged. When a site must edit one before the fix is released in `fulldotdev/ui`, list the file, the change and the reason here, and undo it with the next update. The template edits none.

## Fulldev CMS

Use the blue Fulldev logo, Geist and the shared documentation layout. Centre the homepage title and one Get started action above the editable example. Follow it with two silent recordings of the local editor in one player. Pair each recording with the line it changes. Play them once in view, with manual playback for reduced motion and data saving. Finish with the Astro configuration.

The demo uses the workshop Content Collection entry in a browser frame at `localhost:4321/workshop/?edit`. The entry name, text limits and available images come from Astro. The editable text has dashed primary outlines that turn solid on focus. A list below the page shows each change in words and lets visitors revert it. The draft stays in the current tab. The illustration is local, with the same description in both colorways.
