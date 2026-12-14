---
type: docs
title: "Send changes to GitHub for review"
description: "Use the same collection schema to save an edit on a separate GitHub branch without changing the local entry."
label: GitHub drafts
group: Publishing
order: 3
---

## Choose where saves go

By default, `cms()` writes to your local collection. Use GitHub mode if you want to review the change as a pull request. The editor still runs on your own machine in `astro dev`. Both modes use the same schema and fields.

## Connect a repository

Start with a clean checkout of the base branch. The entry must match the file on GitHub byte for byte, including line endings. A mismatch stops the save. In `astro.config.mjs`, replace the repository and base branch with your own.

```ts
import { defineConfig } from "astro/config"
import cms from "@fulldotdev/cms/astro"

export default defineConfig({
  integrations: [
    cms({ github: { repository: "owner/site", base: "main" } }),
  ],
})
```

If Astro lives in a subdirectory, add `directory: "apps/site"` next to `base`. Use the path from the repository root to the Astro project. Omit it when the site is at the repository root.

Create a [fine-grained GitHub token](https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/managing-your-personal-access-tokens) restricted to that repository, with read and write access to **Contents**. Use an account with permission to create a branch. Choose an expiration date.

Provide the token through your shell's secret manager as `FULLDEV_CMS_GITHUB_TOKEN` in the environment of the process that runs `astro dev`. Restart the dev server. Keep the token out of configuration files, client scripts and public environment variables. Only run this on a trusted local project.

## Save a draft

Open `/workshop/?edit` from [Get started](/docs/). Change the pickup time and choose **Save draft**. The server reads the original file at the base commit and validates the edit. A successful save creates one commit on a new `cms/` branch. Your checkout and the base branch stay unchanged.

Choose **Last draft** to see the comparison on GitHub. Open a pull request there to start the review. Each new save starts from the configured base, so combine related changes in one save. Remove unneeded draft branches through your normal GitHub workflow.

## Editing with a team

The local integration assumes one developer at their own computer. Never expose the dev server or share a token with editors. For a site with team sign-in, see [hosting options](/docs/hosting/).
