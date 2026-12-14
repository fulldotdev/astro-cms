import type { APIRoute } from "astro"
import { parseFrontmatter } from "astro/markdown"

import { getLlmsHead, getMarkdown, getMarkdownPages } from "@/lib/markdown"

export const GET: APIRoute = async ({ site }) => {
  const pages = await Promise.all(
    (await getMarkdownPages()).map(async ({ page, path }) => {
      const source = await getMarkdown(page)
      const { rawFrontmatter, content } = parseFrontmatter(source)
      let text = source
      if (rawFrontmatter) {
        const fence = "`".repeat(
          Math.max(
            3,
            ...(rawFrontmatter.match(/`+/g) ?? []).map((run) => run.length + 1)
          )
        )
        const format = source.replace(/^\uFEFF/, "").startsWith("+++")
          ? "toml"
          : "yaml"
        text = `${fence}${format}\n${rawFrontmatter.trim()}\n${fence}\n\n${content.replace(/^(?:[ \t]*\r?\n)+/, "")}`
      }
      return `---\n\n# ${page.data.title}\n\nSource: ${new URL(path, site)}\n\n${text.trimEnd()}`
    })
  )
  return new Response(`${await getLlmsHead()}\n${pages.join("\n\n")}\n`)
}
