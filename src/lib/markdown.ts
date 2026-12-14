import { readFile } from "node:fs/promises"
import type { CollectionEntry } from "astro:content"

import {
  getCanonical,
  getGlobal,
  getIndexedPages,
  getMarkdownHref,
  getPageHref,
} from "@/lib/content"

type Page = CollectionEntry<"pages">

// A layout that shows other pages, such as an overview, adds them to its
// source with a <type>.md.ts next to its layout.
const templates = import.meta.glob<{
  default: (page: Page, source: string) => Promise<string>
}>("../layouts/*.md.ts", { eager: true })

// The Markdown version of a page: its source file as is, frontmatter
// included, or that source with what its layout's template adds.
export async function getMarkdown(page: Page) {
  const source = await readFile(page.filePath!, "utf8")
  const template = templates[`../layouts/${page.data.type}.md.ts`]?.default
  return template ? template(page, source) : source
}

export const getMarkdownPages = async () =>
  (await getIndexedPages())
    .map((page) => ({
      page,
      path: getMarkdownHref(getPageHref(page)),
      canonical: getCanonical(getPageHref(page), page.data.seo?.canonical),
    }))
    .sort((a, b) => a.path.localeCompare(b.path))

export async function getLlmsHead() {
  const site = import.meta.env.SITE.replace(/\/$/, "")
  const { name, description } = await getGlobal()
  return `# ${name}\n\n> ${description}\n\nPublic pages of ${site} as Markdown. Follow the links below for individual pages. The homepage is at ${site}/index.md.\n\n[All pages in one file](${site}/llms-full.txt)\n`
}
