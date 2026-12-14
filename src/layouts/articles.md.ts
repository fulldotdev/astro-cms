import type { CollectionEntry } from "astro:content"

import { getArticles, getMarkdownHref, getPageHref } from "@/lib/content"

type Page = CollectionEntry<"pages">

export default async function articles(page: Page, source: string) {
  const articles = (await getArticles(page)).map(
    (article) =>
      `- [${article.data.title}](${getMarkdownHref(getPageHref(article))}): ${article.data.description}`
  )
  return `${source.replace(/\n?$/, "\n")}\n${articles.join("\n")}\n`
}
