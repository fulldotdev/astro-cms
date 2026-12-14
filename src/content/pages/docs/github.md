---
type: docs
title: "Save Astro content to a GitHub branch"
description: "Use Fulldev CMS as a Git-based CMS for Astro. Each save creates a commit on a new branch for review and leaves your local files alone."
label: GitHub drafts
group: Sharing
order: 3
---

## Connect a repository

Start with the [local integration](/docs/). Your entry must match the file on the base branch, including line endings. In `astro.config.mjs`, replace `owner/site` and `main` with your repository and branch.

```ts
import { defineConfig } from "astro/config"
import cms from "@fulldotdev/cms/astro"

export default defineConfig({
  integrations: [
    cms({ github: { repository: "owner/site", base: "main" } }),
  ],
})
```

For a monorepo, add `directory: "apps/site"` beside `base`, using the path from the repository root to the Astro project.

## Set up access

Create a [fine-grained GitHub token](https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/managing-your-personal-access-tokens) for that repository with **Contents** read and write access. Choose an expiration date. The account must be able to create branches.

Set `FULLDEV_CMS_GITHUB_TOKEN` through your shell's secret manager and restart `astro dev`. Keep the token out of your code and browser. Only use it with a trusted local project.

The editor has no sign-in screen. Every save uses that token. Keep the dev server local. For individual accounts, see [team access](/docs/hosting/).

## Save a draft

Open a page with `?edit`, make your changes and choose **Save draft**. Each save starts from the base branch and creates a new `cms/` branch. Save related changes together.

Choose **Last draft** to compare the changes on GitHub and open a pull request. For private repositories, sign in with an account that has access.

If you see **403** or **502**, check the token, permissions, repository path and base branch. After a network interruption, check for an existing draft before retrying.

## Publish or undo

Review the diff, preview and checks before merging. Your host deploys according to its settings. Saving a draft leaves the base branch unchanged.

To undo a merge, use [Revert on GitHub](https://docs.github.com/en/pull-requests/collaborating-with-pull-requests/incorporating-changes-from-a-pull-request/reverting-a-pull-request) or restore the affected fields in a new branch.
