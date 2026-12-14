// Checks the built Markdown versions against their source files, at the
// end of the build (src/integrations/check-build.ts): each indexed page is
// its source as is, or starts with it when its layout has a Markdown
// template, and pages marked seo.noindex have none.
import assert from "node:assert/strict"
import { existsSync, readdirSync, readFileSync } from "node:fs"
import { join } from "node:path"
import { test } from "node:test"
import { parseFrontmatter } from "astro/markdown"

const files = (dir: string, extension: string) =>
  readdirSync(dir, { recursive: true, encoding: "utf8" })
    .filter((file) => file.endsWith(extension))
    .map((file) => join(dir, file))

const sources = files("src/content/pages", ".md").map((file) => {
  const content = readFileSync(file)
  const { frontmatter, rawFrontmatter } = parseFrontmatter(content.toString())
  const type = frontmatter.type
  return {
    file,
    content,
    // llms-full.txt shows the frontmatter as a fenced block, so a page is in
    // it when its frontmatter is.
    frontmatter: rawFrontmatter.trim(),
    noindex: frontmatter.seo?.noindex === true || frontmatter.draft === true,
    template: existsSync(`src/layouts/${type}.md.ts`),
  }
})
const built = files("dist", ".md").map((file) => ({
  path: "/" + file.slice("dist/".length),
  content: readFileSync(file),
}))
const matches = (source: (typeof sources)[number], output: Buffer) =>
  source.template
    ? output.subarray(0, source.content.length).equals(source.content)
    : output.equals(source.content)

test("every indexed page has its source as Markdown version", () => {
  for (const source of sources.filter((source) => !source.noindex))
    assert.equal(
      built.filter(({ content }) => matches(source, content)).length,
      1,
      `One Markdown version of ${source.file}`
    )
  for (const { path, content } of built)
    assert.ok(
      sources.some((source) => !source.noindex && matches(source, content)),
      `${path} comes from an indexed source`
    )
})

test("pages marked seo.noindex have no Markdown version", () => {
  const full = readFileSync("dist/llms-full.txt")
  for (const source of sources.filter((source) => source.noindex)) {
    assert.ok(
      !built.some(({ content }) => content.includes(source.content)),
      `${source.file} is not published as Markdown`
    )
    assert.ok(
      !full.includes(source.frontmatter),
      `${source.file} not in llms-full.txt`
    )
  }
})

test("the full file preserves every published Markdown body", () => {
  const full = readFileSync("dist/llms-full.txt", "utf8")
  for (const { path, content } of built) {
    const body = parseFrontmatter(content.toString())
      .content.replace(/^(?:[ \t]*\r?\n)+/, "")
      .trimEnd()
    assert.ok(full.includes(body), `${path} body is preserved in llms-full.txt`)
  }
})

test("every Markdown version is listed with its media type and canonical page", () => {
  const llms = readFileSync("dist/llms.txt", "utf8")
  const headers = readFileSync("dist/_headers", "utf8")
  const site = llms.match(/^Public pages of (\S+) /m)![1]
  for (const { path } of built) {
    assert.ok(
      llms.includes(`](${new URL(path, site).href})`),
      `${path} in llms.txt`
    )
    const block = headers
      .split("\n\n")
      .find((block) => block.startsWith(`${new URL(path, site).pathname}\n`))
    assert.match(
      block ?? "",
      /^ {2}Content-Type: text\/markdown; charset=utf-8\n {2}Link: <https:\/\/[^>]+>; rel="canonical"$/m,
      `${path} in _headers`
    )
  }
  assert.match(
    headers,
    /\/llms\.txt\n {2}Content-Type: text\/plain; charset=utf-8/
  )
})
