# Fulldev CMS

Add the integration to an Astro 7 site with local Content Collections.

```ts
import { defineConfig } from "astro/config"
import cms from "@fulldotdev/cms/astro"

export default defineConfig({ integrations: [cms()] })
```

Open an existing page with `?edit` in the local HTTP dev server. Click the text and save the entry to your checkout or choose [GitHub drafts](../src/content/pages/docs/github.md). The editor reads the collection schema and validates the whole entry. See [setup](../src/content/pages/docs/index.md) and [supported fields](../src/content/pages/docs/fields.md).

The production build contains no local editor. Review and deploy changes through your usual Git workflow.

Build with `vp exec tsc -p editor` in the repository root. This package is private pending release approval.
