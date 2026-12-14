import assert from "node:assert/strict"
import test from "node:test"

import { createDraft } from "./github.ts"

const origin = "https://preview.example.com"
const path = "src/content/shops/workshop.json"
const config = {
  origin,
  repository: "owner/shop",
  base: "main",
  path,
  fields: { title: 80, hours: 40, image: ["/red.svg", "/blue.svg"] },
  authorize: async () => "test-session",
}
const before = { title: "Saturday", hours: "10\u00a0am", image: "/blue.svg" }
const proposal = { before, after: { ...before, title: "Sunday" } }
function request(input: object, from = origin) {
  return new Request("http://internal-proxy/api/draft", {
    method: "POST",
    headers: { origin: from, "content-type": "application/json" },
    body: JSON.stringify(input),
  })
}

test("A draft needs the editor’s session, its own origin and exactly the permitted fields and media", async (t) => {
  const network = t.mock.method(globalThis, "fetch", async () =>
    Response.error()
  )
  assert.equal(
    (
      await createDraft(request(proposal), {
        ...config,
        authorize: async () => null,
      })
    ).status,
    403
  )
  assert.equal(
    (await createDraft(request(proposal, "https://other.example.com"), config))
      .status,
    403
  )
  for (const after of [
    { ...before, code: "new" },
    { ...before, image: "/unknown.svg" },
    { ...before, title: " " },
    { ...before, title: " Sunday " },
    { title: "Sunday" },
    { ...before, title: "x".repeat(81) },
  ]) {
    assert.equal(
      (await createDraft(request({ before, after }), config)).status,
      422
    )
  }
  assert.equal(network.mock.callCount(), 0)
})

test("A stale page cannot write and a draft preserves unrelated bytes without moving the base", async (t) => {
  const writes: string[] = []
  const entry = { ...before, faqs: [{ answer: "Open all day" }] }
  const source = JSON.stringify(entry).replace(
    '"faqs":',
    '"id":9007199254740993,"faqs":'
  )
  let saved = ""
  t.mock.method(globalThis, "fetch", async (url: string, init: RequestInit) => {
    const endpoint = new URL(url).pathname.replace("/repos/owner/shop/", "")
    if (endpoint === "commits/main")
      return Response.json({ sha: "head", commit: { tree: { sha: "base" } } })
    if (endpoint === "contents/" + path)
      return Response.json({
        type: "file",
        path,
        encoding: "base64",
        content: Buffer.from(source).toString("base64"),
      })
    writes.push(endpoint)
    const data = JSON.parse(init.body as string)
    if (endpoint === "git/trees") {
      assert.equal(data.base_tree, "base")
      assert.equal(data.tree.length, 1)
      assert.equal(data.tree[0].path, path)
      saved = data.tree[0].content
    }
    if (endpoint === "git/refs") {
      assert.equal(init.method, "POST")
      assert.match(data.ref, /^refs\/heads\/cms\//)
    }
    return Response.json({ sha: "draft" })
  })
  const stale = { ...proposal, before: { ...before, title: "Friday" } }
  assert.equal((await createDraft(request(stale), config)).status, 409)
  assert.equal(writes.length, 0)
  const response = await createDraft(request(proposal), config)
  assert.equal(response.status, 201)
  assert.equal(saved, source.replace('"Saturday"', '"Sunday"'))
  assert.deepEqual(writes, ["git/trees", "git/commits", "git/refs"])
  assert.match(
    (await response.json()).compare,
    /\/owner\/shop\/compare\/main\.\.\.cms\//
  )
})
