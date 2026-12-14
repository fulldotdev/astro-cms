import type { APIRoute } from "astro"

import { getCanonical, getIndexedPages, getPageHref } from "@/lib/content"

// Indexed pages at their own canonical URL: a page whose seo.canonical names
// another URL stays out, as search engines index that URL instead.
export const GET: APIRoute = async () => {
  const urls = (await getIndexedPages())
    .map((page) => ({
      url: getCanonical(getPageHref(page)),
      canonical: getCanonical(getPageHref(page), page.data.seo?.canonical),
    }))
    .filter(({ url, canonical }) => url === canonical)
    .map(({ url }) => `<url><loc>${url}</loc></url>`)
    .join("")

  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls}</urlset>`,
    { headers: { "Content-Type": "application/xml" } }
  )
}
