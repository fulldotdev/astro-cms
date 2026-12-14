---
type: docs
title: "Troubleshoot a draft that did not save"
description: "Find the cause of a missing field, a rejected save or a preview that shows an earlier version."
label: Troubleshooting
group: Resources
order: 6
---

## Nothing is editable

Check that the editing script ran on the preview route. Each `data-cms` name must appear once inside the editor root and belong to a plain text leaf or a supported image. Check the console for a missing image choice or a duplicate field.

## The server rejected the draft

- **400 or 415**. Send JSON with `save` to the same origin. Check whether a proxy changes the request.
- **403**. Confirm the editor is signed in, the session permits this document and the origin matches the configured value.
- **409**. The deployed page and GitHub disagree. Copy your text, refresh the preview from the base branch and try again.
- **413 or 422**. Send at most 64 KiB. Supply exactly the allowed fields, nonempty strings within their limits and approved image paths. Make a change before saving. Check that the source is a valid JSON object.
- **500**. Check the server configuration, including the exact origin without a trailing slash. Choose a repository in `owner/name` form, a branch such as `main` or `release-1.0`, and an existing JSON file under `src/content/`.
- **502**. Check the server log from `onGitHubError`. A GitHub 401 or 403 can indicate an expired token or insufficient access, 404 can mean a missing repository, branch or path, and 429 indicates a rate limit. A null status means no response arrived. Check for an existing draft before retrying after a network interruption.

## The site still shows the old text

The compare link opens a branch. It does not publish. Check the pull request’s latest commit, the deployment status and the domain you are viewing. [Review the publishing steps](/docs/publishing/).
