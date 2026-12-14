# Fulldev CMS

Add the integration to an Astro 7 site with local Content Collections.

```ts
import { defineConfig } from "astro/config"
import cms from "@fulldotdev/cms/astro"

export default defineConfig({ integrations: [cms()] })
```

Open an existing page with `?edit` in the local HTTP dev server. Click the text and save the entry to your checkout or choose [GitHub drafts](../src/content/pages/docs/github.md). The editor reads the collection schema and validates the whole entry. See [setup](../src/content/pages/docs/index.md) and [supported fields](../src/content/pages/docs/fields.md).

A local save changes the file in your working tree. Commit and push when you're ready. GitHub mode uses a server-side token to create a draft branch. The integration runs only in `astro dev` and has no built-in sign-in screen.

For a shared preview with individual accounts, [explore the Fulldev app](https://full.dev/en/apps/cms/). Editors can work in the browser without running Astro, and guests can [leave feedback](https://full.dev/en/apps/website-feedback/) when you enable it.

Build with `vp exec tsc -p editor` in the repository root. This package is private pending release approval.
