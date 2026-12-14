---
type: docs
title: "Hosting and team access for Astro CMS"
description: "Keep your existing host. Edit locally with Astro or give your team a shared preview, feedback and publishing through the Fulldev app."
label: Hosting and access
group: Sharing
order: 4
---

## Keep your host

The [Astro integration](/docs/) runs on localhost during development. Your production build includes no editor or local save route. Deploy your site as usual, including to a static host.

## Give editors access

For local editing, run `astro dev` and open a page with `?edit`. You can save to your checkout or a [GitHub branch](/docs/github/). If you build an online editor, you need to handle sign-in and file permissions yourself.

For a team, the [Fulldev app](https://full.dev/en/apps/cms/) handles accounts, GitHub access, shared previews and checks before publication. Each editor signs in to Fulldev and changes only the fields you allow. Editors need no GitHub account.

## Collect feedback

With [Website feedback](https://full.dev/en/apps/website-feedback/) enabled, guests can click a spot in the preview and comment without an account or editing rights. Comments are separate from the local Astro integration.
