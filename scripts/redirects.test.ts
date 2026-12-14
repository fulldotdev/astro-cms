// Checks Netlify's built _redirects at the end of the build
// (src/integrations/check-build.ts): Netlify serves a page before it
// redirects, so a redirect needs a path without a page, and a redirect to a
// page of this site needs that page.
import assert from "node:assert/strict"
import { readFileSync, statSync } from "node:fs"
import { join } from "node:path"
import { test } from "node:test"

const redirects = readFileSync("dist/_redirects", "utf8")
  .split("\n")
  .filter(Boolean)
  .map((line) => {
    const [from = "", to = ""] = line.split(" ")
    return { from, to }
  })
const isFile = (file: string) =>
  statSync(file, { throwIfNoEntry: false })?.isFile() ?? false
const isPage = (path: string) => {
  const file = join("dist", decodeURI(path))
  return path.endsWith("/")
    ? isFile(join(file, "index.html"))
    : isFile(file) || isFile(join(file, "index.html"))
}

test("every redirect starts where no page is", () => {
  for (const { from } of redirects)
    assert.ok(!isPage(from), `${from} is a page, so it never redirects`)
})

test("every redirect to this site reaches a page", () => {
  for (const { from, to } of redirects) {
    const path = to.split(/[?#]/)[0]!
    if (to.startsWith("/") && !/[:*]/.test(path))
      assert.ok(isPage(path), `${from} goes to ${to}: no page`)
  }
})
