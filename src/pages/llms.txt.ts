import type { APIRoute } from "astro"

import { getPageLocale, locales } from "@/lib/content"
import { getLlmsHead, getMarkdownPages } from "@/lib/markdown"

// An index for agents (llmstxt.org): every indexed page by language, with a
// link to its Markdown version.
export const GET: APIRoute = async ({ site }) => {
  const pages = await getMarkdownPages()
  const languages = locales
    .map((locale) => {
      const links = pages
        .filter(({ page }) => getPageLocale(page) === locale)
        .map(
          ({ page, path }) =>
            `- [${page.data.title}](${new URL(path, site)}): ${page.data.description}`
        )
      return links.length ? `## ${locale}\n\n${links.join("\n")}` : ""
    })
    .filter(Boolean)
  return new Response(`${await getLlmsHead()}\n${languages.join("\n\n")}\n`)
}
