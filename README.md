# Astro template

The standard setup for Fulldev's content-driven Astro sites. Create a new site with **Use this template** on GitHub, then follow the steps below.

## Stack

- [Astro](https://astro.build) 7, static output, Markdown content collections with strict zod schemas
- Multiple languages, each with its own pages, and a blog with an overview and articles
- [Tailwind CSS](https://tailwindcss.com) 4 and [Fulldev UI](https://ui.full.dev) through the shadcn CLI
- SEO: canonical links, Open Graph, `WebSite`, `Organization` and `BlogPosting` structured data, `sitemap.xml` and `robots.txt`, plus `llms.txt`, `llms-full.txt` and the Markdown source of every indexed page for agents
- Share images: indexed pages without `seo.image` use their hero in a browser frame.
- Cookieless [PostHog](https://posthog.com) pageview statistics, loaded after the page through a `/ingest` proxy
- [Netlify](https://www.netlify.com) hosting, Netlify Forms and security headers in `netlify.toml`
- pnpm, Node 24, [Vite+](https://viteplus.dev): its formatter sorts imports and Tailwind classes and its linter lints all code, configured in `vite.config.ts`; ESLint lints `.astro` markup

## Start a new site

1. Create the repository from this template in `fulldotdev`, clone it to `~/projects/<name>` and run `vp install`.
2. Set `name` in `package.json`, and `site` and the favicon `name` and `short_name` in `astro.config.ts`.
3. Set the languages in `astro.config.ts`, fill in `src/content/globals/<locale>.json`, replace `public/favicon.svg`, replace the placeholder pages in `src/content/pages`, the example redirect in `src/content/redirects.json` and the photos in `src/assets` (run `vp run images` after adding photos). Link translations with `translationKey` (see AGENTS.md). Remove `en` everywhere for a Dutch-only site, including its 404 rule in `netlify.toml`.
4. Set the theme tokens in `src/styles/global.css` and record the design in `DESIGN.md`. Fonts are configured in `astro.config.ts` and loaded with `<Font>` in `src/layouts/base.astro`; remove both for the system font.
5. Put `phc_txCmZNAK3YueTeNyvtXmnh9JvK2LdbF3hK3kvxRcEJou` in `src/components/elements/posthog.astro`. It is the key of the full.dev project in the Fulldev PostHog organization, which every Fulldev site and app shares. For a different project, enable Cookieless server hash mode in its Web analytics settings.
6. Create the Netlify site from the repository, turn on form detection (new sites have it off), and set the form notification addresses.
7. Put the site's Netlify name in `netlify-checks` of `.github/workflows/check.yml` (`netlify/<site>/deploy-preview`).
8. Run `vp run dev`, then `vp run check` and `vp run build`.

The template itself deploys to [fulldev-astro-template.netlify.app](https://fulldev-astro-template.netlify.app), with a Deploy Preview for every PR.

See [AGENTS.md](AGENTS.md) for the structure, rules and workflow.
