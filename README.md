# Fulldev CMS

[Try the editor](https://cms.full.dev/#editor) · [Documentation](https://cms.full.dev/docs/)

Edit [Astro Content Collections](https://docs.astro.build/en/guides/content-collections/) on the page. Fulldev CMS reads your existing schema and saves changes to Markdown frontmatter or JSON. Your site keeps its components, files and deployment process.

## Quick start

In an Astro 7 site with a local `glob()` collection, install the [release package](https://github.com/fulldotdev/astro-cms/releases) with your package manager.

```sh
vp add -D https://github.com/fulldotdev/astro-cms/releases/download/v0.1.0/fulldotdev-cms-0.1.0.tgz
```

Add the integration to `astro.config.mjs`.

```ts
import { defineConfig } from "astro/config"
import cms from "@fulldotdev/cms/astro"

export default defineConfig({ integrations: [cms()] })
```

Run `astro dev`, open a page on localhost with `?edit`, click an outlined heading and save. Check the change with `git diff`. Commit when you’re ready. The integration runs only on the local dev server.

- [Get started with a sample collection](src/content/pages/docs/index.md)
- [Editable text, images and schema limits](src/content/pages/docs/fields.md)
- [Save to a new GitHub branch](src/content/pages/docs/github.md)
- [Hosting, sign-in and team access](src/content/pages/docs/hosting.md)

For shared previews, client accounts, comments and publishing, see the [Fulldev app](https://full.dev/en/apps/cms/).

## Development

Use Node 24 and [Vite+](https://viteplus.dev/). Run `vp install --frozen-lockfile`, then `vp run dev` for the docs, `vp run check` for the editor tests and source checks, and `vp run build` for the static site. The docs demo edits only the current tab. Exit or reload to restore the page.

Run `vp exec tsc -p editor` to build the [package](editor/README.md). To try your build in a sibling project, run `vp add -D file:../astro-cms/editor` there.

## License

[MIT](LICENSE). The docs include [third-party components and fonts](THIRD_PARTY_NOTICES.md).
