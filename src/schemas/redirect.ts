import { z } from "astro/zod"

// The redirects in src/content/redirects.json, each from a path that no longer
// has a page to a page or URL. Netlify's placeholders and splats, such as
// /blog/* to /news/:splat, work as written. Netlify's _redirects separates
// its fields with spaces, so a path has none.
const path = z.string().regex(/^\S+$/, "Write a space in a path as %20.")
// Netlify matches a path with and without its trailing slash.
const key = (from: string) => from.replace(/(.)\/$/, "$1")
const site = new URL(import.meta.env.SITE).host

export const redirectsSchema = z
  .strictObject({
    from: path.startsWith("/"),
    // A redirect to this site is a path, so the build checks its page.
    to: path
      .regex(/^(\/(?!\/)|https?:\/\/)/, "Start with / or https://.")
      .refine(
        (to) => to.startsWith("/") || URL.canParse(to),
        "Write a full URL, such as https://example.com/new/."
      )
      .refine(
        (to) => to.startsWith("/") || URL.parse(to)?.host !== site,
        "Write a redirect to this site as a path, such as /new/."
      ),
    // 301 for a page that moved for good, 302 for a temporary one.
    status: z.union([z.literal(301), z.literal(302)]).default(301),
  })
  .array()
  .refine(
    (redirects) =>
      new Set(redirects.map(({ from }) => key(from))).size === redirects.length,
    "Two redirects share a from."
  )
