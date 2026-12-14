# Fulldev CMS

This private release candidate contains the standalone editor in [editor](editor/README.md) and its Astro documentation site. Only the documentation is built to `dist`. Try the editor on the homepage or a guide to edit its heading and intro in memory. Exit or reload to restore the page. The demo has no save route.

Use Node 24 and `vp install --frozen-lockfile`. Run `vp run dev` for the docs, `vp run check` for the package, tests and site sources, and `vp run build` for the site, social images and output checks. Build the package alone with `vp exec tsc -p editor`. Follow [Get started](src/content/pages/docs/index.md) and [GitHub drafts](src/content/pages/docs/github.md) to use it in another site.

The docs use the [Fulldev Astro template](https://github.com/fulldotdev/astro-template). The target host is cms.full.dev. The existing site alias stays in place until the docs and package are approved together. No package is published from this repository.
