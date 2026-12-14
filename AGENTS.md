# Astro site

A static, content-driven Astro site built on the Fulldev Astro template.

## Commands

Run scripts with `vp run <script>`; Netlify runs them with pnpm.

- `dev` serves the site with the redirects and headers of `netlify.toml`; those of `src/content/redirects.json` apply from `build` on.
- `fix` fixes formatting and lint; run it before you commit. `check`, read-only: Vite+ checks the formatting and lint of all code (`vite.config.ts`), ESLint the `.astro` markup (`eslint.config.js`), then knip, the source image check, `tsc` `tsconfig.json` and `astro check` the types.
- `build` compiles to `dist`, then runs `fulldev-check`: static HTML, links, SEO and sitemap checks. The build also verifies its Markdown exports, redirects and share images, and a Netlify build writes its commit to `/.well-known/build.json`, from which Fulldev Sites tells that a publish is live. There are no tests: the site's logic is its build, which checks itself.
- `images` converts source photos in `src` to the standard below and updates their references. Run it after adding photos or pulling CMS uploads.

## Phases

1. Working: work locally with `dev` and `check`. Nothing goes to GitHub or Netlify.
2. Pull request: run `build` locally, then open a PR. Netlify builds a Deploy Preview with `build`, and GitHub runs `check`. An authorized agent may merge once both pass.
3. Merge: Netlify runs `build` for production.

## Layout

- `src/content/pages/<path>.md` renders at `/<path>/`; `index.md` is the homepage and `<folder>/index.md` the folder's page.
- Languages: the default locale (`nl`) lives at the root, other locales in `src/content/pages/<locale>/` under `/<locale>/`. Each language has its own pages with freely translated slugs. Pages with the same `translationKey` are translations of each other: when both are indexed, they get `hreflang` links and the language switch goes to them, otherwise to the home of that language.
- `src/content/globals/<locale>.json`: site name, labels, contact details, header and footer per language. `src/content/redirects.json`: the site's redirects.
- Articles: a folder such as `blog/` has an `index.md` with `type: articles`, which lists the `type: article` pages in that folder.
- `src/schemas/page.ts` is the union of page types, chosen by frontmatter `type`; each type has a schema in `src/schemas/pages/<type>.ts` and a layout in `src/layouts/<type>.astro`, which maps content to block props. `base.astro` is the shared shell.
- A `page` lists its `sections` in order, each with a `type`: `hero`, `features`, `faqs`, `cta`, `content` (the page's title and body) or `contact` (the page's title and body beside a contact form). A page without `sections` is one `content` section. `hero`, `content` and `contact` each show the page's main heading, so a page has one of them. `src/schemas/section.ts` is the union of section types, each with a schema in `src/schemas/sections/<type>.ts`; `src/layouts/sections.astro` draws each with its Fulldev UI block.
- `src/components/ui` and `src/components/blocks`: unchanged [Fulldev UI](https://ui.full.dev) copies, as are the items `images` (`scripts/images.ts`) and `og` (`scripts/og.ts`, `scripts/open-graph.test.ts`, `scripts/netlify-cache` and `src/lib/og.ts`). Site components live in `src/components/elements`; they receive content through props.

## Rules

- Anything the editor marks as an error or warning must also fail `check`. When it does not, add a check step instead of only fixing the instance.
- Content owns copy and semantic values; frontmatter never holds classes, HTML or component details.
- A new page type: add its schema to `src/schemas/pages/` and `src/schemas/page.ts`, create its layout, and use `type: <type>` in content. `src/pages/[...page].astro` stays generic. Map page types to their typed layouts in `src/layouts/content.astro`.
- A new section type: add its schema to `src/schemas/sections/` and `src/schemas/section.ts`, and draw it in `src/layouts/sections.astro`. A section type says what the section is, such as `hero`, never which block draws it, so a site changes blocks without touching content.
- Use an existing Fulldev UI component or block before writing one. Install with `vp run ui:add @fulldev/<name>`. Import a component through its index. Do not edit installed copies: fix the library in `fulldotdev/ui`, release, and update the site with `scripts/update-site.mjs` from `fulldotdev/ui`.
- Rebuilding an existing site follows [docs/rebuild.md](docs/rebuild.md).
- Design decisions, lint exceptions and edits to installed Fulldev UI items are recorded in `DESIGN.md`, not here. Lint exceptions go in `eslint.site.js`, which the site owns; `eslint.config.js` comes from the template.
- Add a language: add it to `i18n.locales` in `astro.config.ts`, add `src/content/globals/<locale>.json` with its `languageName` and `src/content/pages/<locale>/`, and in `netlify.toml` add a 404 rule. Remove one the same way. A site with one language keeps only the default locale and has no language switch.
- Translations use the same `translationKey` as their source. Review translation completeness and freshness in the PR.
- Every indexed page has a Markdown version at `/<path>.md` (`/index.md` for the homepage), listed in `llms.txt`: its source file as is, or, for a layout that shows other pages, its source with what `src/layouts/<type>.md.ts` adds. Use root-relative links to web pages, such as `/contact/`, so they work in HTML and Markdown. Source image paths remain as written.
- Never add a site-wide `noindex`, as an `X-Robots-Tag` header or a robots meta tag. Netlify already noindexes Deploy Previews and branch deploys, and a site-wide one also reaches production and takes it out of Google. Use `seo.noindex` for a single page; it also keeps the page out of the sitemap, `llms.txt` and the Markdown versions. The one exception is a customer demo on its own Netlify site before launch: an `X-Robots-Tag: noindex` header on `/*` in `netlify.toml`, commented as demo-only, which the launch issue removes.
- Source photos are WebP, quality 90, at most 3840 pixels on the longest edge, in their original orientation and never upscaled; Astro makes the delivery sizes, and no component asks for a wider image. `scripts/images.ts` reads the real format, not the extension. PNG, SVG and GIF files are graphics and keep their format; run `vp run images <file>` for a photo saved as `.png`.
- `scripts/images.ts --check` fails only on what a developer adds: JPEG content in a `.jpg` or `.jpeg` file, and photos over 3840 pixels. It only warns on other mismatches, such as a PNG saved as `.webp`: when the browser cannot encode WebP, as on an iPhone, CloudCannon saves the upload as PNG under the `.webp` name. With the options below, an upload through an image input or rich text editor never fails a publish PR. A JPEG uploaded through CloudCannon's file browser is not converted and does fail `check`; run `vp run images` then, and whenever the check warns.
- CloudCannon sites convert uploads in the browser. Give every image input, and every rich text input or `_editables` entry that allows images, these options in `cloudcannon.config.yml`, so photo uploads fit within 3840 pixels and are saved as WebP:

  ```yaml
  _inputs:
    image:
      type: image
      options:
        mime_type: image/webp
        width: 3840
        height: 3840
        resize_style: contain
        expandable: false
  ```

- Logos and icons are SVG where possible. A logo or icon input that accepts raster files uses the same options with `width: 800` and `height: 800`, twice the largest size a logo is shown at.
- Redirects go in `src/content/redirects.json`, as `[{ "from": "/old/", "to": "/new/" }]` with an optional `status` (301 or 302); the build writes them to Netlify's `_redirects`. It fails on a path with a space, two redirects from the same path, a redirect that starts at a page, which Netlify would serve instead, a full URL to the site itself instead of a path, or a redirect to a page of the site that does not exist. Keep no `public/_redirects`.
- A Netlify form's `name` is its list of submissions. Give different forms different names; the same form on several pages, such as the contact form in each language, shares one, and needs the same fields there.
- Fonts: configure them in `astro.config.ts` with a `cssVariable` (`--font-sans`, `--font-heading` or `--font-mono`) and `display: "optional"`, and load each with `<Font>` in the head of `src/layouts/base.astro`. Fulldev UI loads no fonts itself. Apply a shadcn preset with `apply <preset> --only theme` and set its fonts here, not as Fontsource imports.
- Page-specific structured data goes in the layout, through the `head` slot of `base.astro`; see `src/layouts/article.astro`. A `page` takes its WebPage type from its sections, in `src/lib/structured-data.ts`.
