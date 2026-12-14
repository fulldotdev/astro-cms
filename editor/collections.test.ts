import assert from "node:assert/strict"
import { AsyncLocalStorage } from "node:async_hooks"
import test from "node:test"
import { z } from "astro/zod"

import { localRequest } from "./access.ts"
import { fieldsFor } from "./fields.ts"
import { annotate, context, wrap, type Page } from "./server.ts"
import { digest, revise } from "./source.ts"

test("Only a rendered field in edit mode can change its own entry, even when other text matches", async () => {
  const schema = z
    .object({
      title: z.string().min(2).max(15).nullable(),
      secret: z.string(),
      published: z.date(),
      subtitle: z.string().default("Default"),
      hero: z.object({ title: z.string() }),
      "hero.title": z.string().readonly().optional(),
      credit: z.string().readonly(),
      image: z.enum(["/a.svg", "/b.svg"]),
    })
    .refine((data) => data.title !== data.secret)
  const data = {
    title: "Saturday",
    secret: "Hidden",
    published: new Date("2026-12-14"),
    subtitle: "Default",
    hero: { title: "Saturday" },
    "hero.title": "Saturday",
    credit: "Photo",
    image: "/a.svg",
  }
  const entry = {
    data,
    collection: "shops",
    id: "workshop",
    filePath: "src/content/shops/workshop.md",
  }
  const content = wrap({ getEntry: async () => entry }, () => ({
    shops: { schema, loader: { name: "glob-loader" } },
  }))
  const scope = new AsyncLocalStorage<Page>()
  context.scope = scope
  const source =
    "---\r\npublished: 2026-12-14\r\nhero:\r\n  title: Saturday\r\ntitle: Saturday # keep\r\nsecret: Hidden\r\ncredit: Photo\r\nimage: /a.svg\r\n---\r\nSaturday **pickup**\r\n"
  const page: Page = {
    markers: new Map(),
    targets: new Map(),
    source: () => source,
    rendering: false,
    github: false,
  }
  const shop = { ...((await content.getEntry()) as typeof entry) }
  await scope.run(page, async () => {
    assert.equal(shop.data.title, "Saturday")
    const published = shop.data.published
    shop.data.published = new Date(published)
    assert.notEqual(shop.data.published, published)
    const props = { ...shop }
    page.rendering = true
    const { title, image, credit } = props.data
    const html = annotate(
      `<p>${shop.data["hero.title"]}</p><p>${shop.data.subtitle}</p><h1>${title}</h1><p>Saturday</p><p>${credit}</p><p>Shop: ${title}</p><img src="${image}">`,
      page
    )
    assert.equal(html.match(/data-fulldev-field=/g)?.length, 2)
    assert.match(html, /data-fulldev-edit="local"/)
    assert.doesNotMatch(html, /\u2063|Hidden/)
    const [target] = page.targets.values()
    assert.deepEqual([...target.fields.keys()], ["title", "image"])
    for (const changes of [
      { credit: "Other" },
      { secret: "Other" },
      { title: "S" },
      { title: "Hidden" },
      { image: "/c.svg" },
    ])
      assert.equal(await revise(source, target, changes), 422)
    const changes = { title: "#1 at 10:30", image: "/b.svg" }
    const result = source
      .replace("Saturday # keep", '"#1 at 10:30" # keep')
      .replace("/a.svg", '"/b.svg"')
    assert.equal(await revise(source, target, changes), result)
    assert.ok(fieldsFor(schema, { ...data, ...changes }).title)
    assert.equal(await revise(result, target, { title: "Stale" }), 409)
  })
  assert.deepEqual(shop.data, data)
})

test("A nested collection edit preserves sibling values, large IDs and Markdown bodies", async () => {
  const schema = z.object({ rows: z.array(z.object({ heading: z.string() })) })
  const fields = new Map([["rows.1.heading", { value: "Old" }]])
  const changes = { "rows.1.heading": "Edited" }
  for (const [ext, source] of [
    [
      "json",
      '{"id":9007199254740993,"rows":[{"heading":"Old"}, {"heading":"Old"}]}\n',
    ],
    [
      "md",
      '---\nrows:\n  - heading: Old\n  - heading: "Old" # note\n---\nOld\n',
    ],
  ]) {
    const target = {
      schema,
      fields,
      digest: digest(source),
      path: "src/content/shops/a." + ext,
    }
    assert.equal(
      await revise(
        source
          .replace("9007199254740993", "9007199254740994")
          .replace("# note", "# changed"),
        target,
        changes
      ),
      409
    )
    const index = source.lastIndexOf('"Old"')
    assert.equal(
      await revise(source, target, changes),
      source.slice(0, index) + '"Edited"' + source.slice(index + 5)
    )
  }
})

test("Only a same-origin JSON save on the local dev server may write to disk", () => {
  const socket = { remoteAddress: "::1", localPort: 4321 }
  const headers = {
    host: "localhost:4321",
    origin: "http://localhost:4321",
    "content-type": "application/json",
  }
  const request = { socket, headers, method: "POST" }
  assert.equal(localRequest(request, true), true)
  for (const change of [
    { origin: "https://other.example" },
    { origin: undefined },
    { host: "other.example", origin: "http://other.example" },
    { "content-type": "text/plain" },
    { "x-forwarded-for": "192.0.2.1" },
    { forwarded: "host=other.example" },
  ])
    assert.equal(
      localRequest({ ...request, headers: { ...headers, ...change } }, true),
      false
    )
  assert.equal(localRequest({ ...request, method: "GET" }, true), false)
  assert.equal(
    localRequest(
      { ...request, socket: { ...socket, remoteAddress: "192.0.2.1" } },
      true
    ),
    false
  )
})
