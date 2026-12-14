---
type: docs
title: "Troubleshoot an edit"
description: "Check the local editor, collection schema and GitHub connection when a change does not appear."
label: Troubleshooting
group: Resources
order: 6
---

## Nothing is editable

Open the page on your local HTTP dev server with `?edit`. Check that `cms()` is in `astro.config.mjs`, restart `astro dev` and use the localhost URL it prints. A production build, a tunnel and a deployed preview do not enable local writes.

Check the entry in `src/content.config.ts`. This preview reads the built-in `glob()` loader and a Zod schema. Render a plain field such as `<h1>{entry.data.title}</h1>`. A prefix, a transformation or a second child in the same element can prevent a match. See [supported fields](/docs/fields/).

## A change will not save

- **403**. Open the page directly on localhost. In GitHub mode, confirm that the dev server received the token.
- **409**. The source value changed or the server lost the editing session. Copy your text, reload the current entry and try again. In GitHub mode, compare your local entry with the base branch, including line endings. Sync the file before you edit.
- **413 or 422**. Keep the change under 64 KiB. Check the full entry against its schema. Use nonempty single-line text and an approved image. Use simple frontmatter values without YAML anchors or block scalars.
- **502**. Check GitHub access, branch name, repository path and token expiry. After a network interruption, look for a draft branch before trying again.

## The public site still shows the old text

A local save changes a file in your checkout. A GitHub save creates a draft branch. Both need your usual [review and deployment](/docs/publishing/) before visitors see a change. The homepage demo keeps its draft only in the current browser tab.
