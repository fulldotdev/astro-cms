# Rebuild an existing site

A rebuild keeps every page, URL and visible text of the live site and raises the design in the same brand.

## Content

- The live HTML is the source; CMS exports miss page-builder content. Save it with Fulldev Scan, from a current worktree of `fulldotdev/fulldev`: `vp run scan <origin> --quick --html --out <site>/.dev/scan` saves every page it crawls to `.dev/scan/html` and the redirects it followed to `.dev/scan/_redirects`.
- Keep visible text word for word, the same pages and URLs, and known redirects as 301s. Fix only technical issues: heading levels, alt text, broken links, duplicate titles and descriptions, structured data per page type. Use only images the live pages show now. Content may move to a better place; add no new text.
- Convert the saved pages to the content model with a converter written for the site, keep code samples as code and drop plugin shortcodes. Astro's Markdown links bare URLs and `www.` even when escaped; keep only the links the source has.
- Download images slowly with retries, identifying as Fulldev, since Cloudflare blocks fast downloads. Then run `vp run images`.
- After each build, run `vp run parity <site>/.dev/scan/html <site>/dist` in that worktree, with absolute paths. Fix each page over 1% missing or note its reason, and check new text for copy the live site lacks. Pass the old site's repeated parts, such as a sidebar or cookie banner, with `--live-skip`, and compare the header, footer, menus and forms once by eye.

## Demo

A demo for the customer runs on its own Netlify site, with form submissions to Sil and no customer analytics, tag manager, chat or cookie banner. It stays out of Google through the demo header in `netlify.toml`, as AGENTS.md describes.

## Done

- `vp run build` passes without errors or warnings.
- Fulldev Scan finds 0 critical and 0 warnings; a hint stays only with a reason. Run Scan from a current worktree of `fulldotdev/fulldev` with `vp run scan <url>`.
- Lighthouse per page type, mobile and desktop: at least 99 for performance and 100 for the rest. Judge final numbers on a Netlify deploy: local serving does not compress and http gives a false forms warning. Lighthouse counts noindex as not crawlable, so run the demo's final scan without the demo header.
- `parity` passes, menus are in the HTML, navigation and footer hold no headings, `lang` is right, and all content reads without JavaScript.

## Launch

Open a launch issue in the repository covering: removing the demo header, the full redirect list from the old CMS and its media URLs, form recipients and Netlify form notifications, the customer's analytics and consent, domain and DNS, editing in Fulldev Sites, and a scan on the live domain.
