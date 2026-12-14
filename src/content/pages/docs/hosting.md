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

## Connect your AI

For a site connected to the Fulldev app, invite your client to the site and give them a role that can edit drafts. Each person [connects their own AI](https://full.dev/en/ai-assistants/) and signs in to Fulldev. The MCP server at `https://app.full.dev/mcp` checks both the connection permissions and their website role.

Try asking “Change Saturday’s opening time to 9 am on the contact page. Show me the preview and leave it unpublished.”

The change goes into a GitHub draft. You can review it in the shared preview. Publishing requires permission. The local Astro integration works without MCP.

## Collect feedback

With [Website feedback](https://full.dev/en/apps/website-feedback/) enabled, guests can click a spot in the preview and comment without an account or editing rights. Comments are separate from the local Astro integration.

With access to Website feedback, your AI can also list open comments and reply to them.
