---
type: docs
title: "Hosting an Astro site with Fulldev CMS"
description: "Keep your current host. Edit locally in Astro or give your team access to a shared preview, feedback and publishing through the Fulldev app."
label: Hosting and access
group: Resources
order: 5
---

## Can I keep my current host?

Yes. The [Astro integration](/docs/) runs on your computer during development. Deploy the finished site through your existing provider. A static host can serve it without a CMS server or a Fulldev account.

## Who can edit the site?

With `astro dev` running, open a page on localhost with `?edit`. You can edit the local collection files without signing in. The editor and the local save route stay out of the production build. Adding `?edit` to a public page gives visitors no editing access.

[GitHub drafts](/docs/github/) use a token on your dev server. It lets the server create a branch. If you build your own online editor, you need to handle sign-in and decide who can edit each file. Keep the dev server local.

## When does a team need the Fulldev app?

Choose the [managed CMS](https://full.dev/en/apps/cms/) when someone needs to change opening hours without running Astro. Each editor signs in to Fulldev and edits the fields they have access to. Fulldev connects the repository, sets up previews and runs the agreed checks before publication. Your team can also request changes through its own AI.

If a client only needs to review a preview, you can enable [Website feedback](https://full.dev/en/apps/website-feedback/). A guest can leave a comment on the page and reply in their own open threads without an account. Commenting gives them no permission to change the page.

The standalone integration includes no comment service. For managed editing or feedback, [request a demo](https://full.dev/en/contact/#first-call) to check compatibility, hosting and pricing for your site.

## Can I use Fulldev UI?

Yes. [Fulldev UI](https://ui.full.dev/) components can render your collection data. Keep each [editable field](/docs/fields/) in its own text element, such as a heading inside a block.
