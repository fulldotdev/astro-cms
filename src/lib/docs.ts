import { render, type CollectionEntry } from "astro:content"

import { getIndexedPages, getPageHref } from "@/lib/content"

type DocsPage = CollectionEntry<"pages"> & {
  data: Extract<CollectionEntry<"pages">["data"], { type: "docs" }>
}

// The guides in reading order, for the navigation, search and pagination.
export async function getDocs() {
  const pages = (await getIndexedPages()).filter(
    (page): page is DocsPage => page.data.type === "docs"
  )
  return pages
    .map((page) => ({
      ...page.data,
      entry: page,
      href: getPageHref(page),
    }))
    .sort((a, b) => a.order - b.order)
}

type Doc = Awaited<ReturnType<typeof getDocs>>[number]

// The navigation groups, in the order of their first guide.
export const groupDocs = (docs: Doc[]) =>
  docs.reduce<{ label: string; links: { label: string; href: string }[] }[]>(
    (groups, doc) => {
      const link = { label: doc.label, href: doc.href }
      const group = groups.find(({ label }) => label === doc.group)
      if (group) group.links.push(link)
      else groups.push({ label: doc.group, links: [link] })
      return groups
    },
    []
  )

// Search finds each guide and each of its sections by name.
export async function getSearchItems(docs: Doc[]) {
  return Promise.all(
    docs.map(async (doc) => {
      const { headings } = await render(doc.entry)
      return {
        label: doc.label,
        items: [
          { label: doc.label, href: doc.href, keywords: doc.title },
          ...headings
            .filter(({ depth }) => depth === 2)
            .map((heading) => ({
              label: heading.text,
              href: `${doc.href}#${heading.slug}`,
              keywords: doc.label,
            })),
        ],
      }
    })
  )
}
