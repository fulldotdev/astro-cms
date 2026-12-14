import { i18n } from "astro:config/server"
import { getCollection, getEntry, type CollectionEntry } from "astro:content"

import type { ArticleSchema } from "@/schemas/pages/article"

type Page = CollectionEntry<"pages">

export const defaultLocale = i18n?.defaultLocale ?? "nl"
export const locales = i18n?.locales.map((locale) =>
  typeof locale === "string" ? locale : locale.path
) ?? [defaultLocale]

export const getLocaleHref = (locale: string) =>
  locale === defaultLocale ? "/" : `/${locale}/`

export function getPageLocale(page: Page) {
  const folder = page.id.split("/")[0]
  return folder !== defaultLocale && locales.includes(folder)
    ? folder
    : defaultLocale
}

// Pages for search engines and agents: all except drafts and those marked
// seo.noindex, such as 404 and bedankt.
const isIndexed = (page: Page) => !page.data.draft && !page.data.seo?.noindex

export const getIndexedPages = () => getCollection("pages", isIndexed)

export async function getTranslations(key?: string) {
  if (!key) return new Map<string, Page>()
  const pages = await getCollection(
    "pages",
    (page) => isIndexed(page) && page.data.translationKey === key
  )
  const translations = new Map(pages.map((page) => [getPageLocale(page), page]))
  if (translations.size < pages.length)
    throw new Error(
      `Two pages in one language share translationKey ${key}: ${pages.map(({ filePath }) => filePath).join(", ")}`
    )
  return translations
}

export async function getGlobal(locale = defaultLocale) {
  const global = await getEntry("globals", locale)
  if (!global) throw new Error(`Add src/content/globals/${locale}.json`)
  return global.data
}

export const getPageHref = (page: Page) =>
  page.id === "index" ? "/" : `/${page.id}/`

export const getCanonical = (path: string, canonical?: string) =>
  new URL(canonical || path, import.meta.env.SITE).href

export const getMarkdownHref = (href: string) =>
  href === "/" ? "/index.md" : `${href.replace(/\/$/, "")}.md`

async function getChildPages(page: Page) {
  const prefix = getPageHref(page).slice(1)
  return getCollection(
    "pages",
    (child) =>
      isIndexed(child) &&
      child.id !== page.id &&
      child.id.startsWith(prefix) &&
      !child.id.slice(prefix.length).includes("/")
  )
}

type ArticlePage = Page & { data: Extract<Page["data"], { type: "article" }> }

export async function getArticles(page: Page) {
  return (await getChildPages(page))
    .filter((child): child is ArticlePage => child.data.type === "article")
    .sort((a, b) => b.data.date.getTime() - a.data.date.getTime())
}

export const getByline = (
  { author, date }: Pick<ArticleSchema, "author" | "date">,
  locale = defaultLocale
) => ({
  image: author.image,
  initials: author.name
    .split(/\s+/)
    .map((word) => word[0])
    .join("")
    .slice(0, 2)
    .toUpperCase(),
  name: author.name,
  date: new Intl.DateTimeFormat(locale, {
    dateStyle: "long",
    timeZone: "UTC",
  }).format(date),
})
