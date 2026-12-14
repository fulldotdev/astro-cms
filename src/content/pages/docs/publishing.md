---
type: docs
title: "Publish or undo an Astro content change"
description: "Review an Astro Content Collection edit in a pull request, check the deploy preview and revert a change if you need to restore the previous version."
label: Publish and undo
group: Publishing
order: 4
---

## Before you merge

For a local save, review the file in Git and push a branch. For a GitHub draft, open the comparison link returned by the editor. Check the target branch, the entry path and the changed fields. A draft can be abandoned without touching the live site.

Create the pull request. Open the hosting provider’s preview for that commit and test the changed section on mobile and desktop. Check that the image and alt text still match, then review the build and accessibility checks required by your repository.

## After you merge

Your host controls deployment. Wait for the production deployment of the merged commit, open the public URL and confirm the edit appears. A saved draft alone never updates production.

## Undo a change

Open the merged pull request on GitHub and use **Revert** to propose the inverse change. If later changes overlap, restore just the affected fields in a new branch. Check that unrelated changes remain, then review and merge again.

[GitHub’s guide to reverting a pull request](https://docs.github.com/en/pull-requests/collaborating-with-pull-requests/incorporating-changes-from-a-pull-request/reverting-a-pull-request)
