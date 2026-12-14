import type { AsyncLocalStorage } from "node:async_hooks"
import type { MiddlewareHandler } from "astro"
import { z } from "astro/zod"
import { parse, type DefaultTreeAdapterMap } from "parse5"

import { at, fieldsFor, record, type Field } from "./fields.ts"
import { digest, documentFor, type Target } from "./source.ts"

type Collection = {
  loader?: { name: string }
  schema?: z.ZodType | ((helpers: { image: () => z.ZodType }) => z.ZodType)
}
type Entry = {
  filePath?: string
  collection: string
  id: string
  data: unknown
}
type Marker = {
  key: string
  value: string
  entry: Entry
  field: Field
  schema: z.ZodType
  images: Map<string, unknown>
}
export type Page = {
  github: boolean
  rendering: boolean
  source: (path: string) => string | undefined
  markers: Map<string, Marker>
  targets: Map<string, Target>
}

// Vite may load the Astro integration and the page in separate module graphs.
const shared = globalThis as typeof globalThis & {
  __fulldevCms?: { scope?: AsyncLocalStorage<Page> }
}
export const context = (shared.__fulldevCms ??= {} as {
  scope?: AsyncLocalStorage<Page>
})

// Invisible separator and variation selectors. Even a truncated label
// must not display part of the tracking key.
const tagPattern = /\u2063[\ufe00-\ufe0f]{16}/u
const clean = (value: string) =>
  value
    .replace(/\u2063[\ufe00-\ufe0f]{0,16}/gu, "")
    .replace(/%E2%81%A3(?:%EF%B8%8[0-9A-F]){16}/gi, "")
function marker() {
  const digits = crypto
    .getRandomValues(new Uint8Array(16))
    .map((byte) => byte % 16)
  return (
    "\u2063" +
    Array.from(digits, (n) => String.fromCharCode(0xfe00 + n)).join("")
  )
}

export function wrap(
  real: Record<string, (...args: unknown[]) => Promise<unknown>>,
  collections: () => Record<string, Collection>
) {
  function decorate(entry: Entry) {
    if (
      !entry?.filePath ||
      !/^(?:src\/)?content\/(?:[\w.-]+\/)*[\w.-]+\.(?:md|json)$/.test(
        entry.filePath
      )
    )
      return entry
    const collection = collections()[entry.collection]
    if (collection?.loader?.name !== "glob-loader" || !collection.schema)
      return entry
    const definition = collection.schema
    const cache = new WeakMap<Page, unknown>()
    if (!record(entry.data)) return entry
    const raw = entry.data
    function current() {
      const page = context.scope?.getStore()
      if (!page?.rendering) return entry.data
      if (cache.has(page)) return cache.get(page)
      const images = new Map<string, unknown>()
      const schema =
        typeof definition === "function"
          ? definition({
              image: () =>
                z
                  .string()
                  .transform((path) => images.get(path) ?? path)
                  .meta({ readOnly: true }),
            })
          : definition
      const fields = fieldsFor(schema, entry.data)
      function mark(value: unknown, key: string): unknown {
        if (typeof value === "string" && fields[key]) {
          const tag = marker()
          page!.markers.set(tag, {
            key,
            value,
            schema,
            entry,
            field: fields[key],
            images,
          })
          return value + tag
        }
        if (Array.isArray(value))
          return value.map((child, i) => mark(child, `${key}.${i}`))
        if (record(value) && Object.getPrototypeOf(value) === Object.prototype)
          return Object.fromEntries(
            Object.entries(value).map(([name, child]) => [
              name,
              /^[a-z_][\w-]*$/i.test(name)
                ? mark(child, key ? key + "." + name : name)
                : child,
            ])
          )
        return value
      }
      const data = mark(entry.data, "")
      cache.set(page, data)
      return data
    }
    // Astro shallow-copies props before middleware. Keeping getters on the
    // individual data fields works for both props: post and props: { post }.
    const data = Object.defineProperties(
      {},
      Object.fromEntries(
        Object.keys(raw).map((key) => [
          key,
          {
            configurable: true,
            enumerable: true,
            get: () => Reflect.get(current() as object, key),
            // Preserve a site's own assignment without marking the replacement
            // as if it were the original field in the source file.
            set(this: object, value: unknown) {
              Object.defineProperty(this, key, {
                value,
                writable: true,
                configurable: true,
                enumerable: true,
              })
            },
          },
        ])
      )
    )
    return { ...entry, data }
  }
  return Object.fromEntries(
    ["getEntry", "getEntries", "getCollection"].map((name) => [
      name,
      async (...args: unknown[]) => {
        if (name === "getEntry" && context.scope?.getStore()?.rendering) {
          for (const [i, arg] of args.entries())
            if (typeof arg === "string") args[i] = clean(arg)
        }
        const result = await real[name](...args)
        return Array.isArray(result)
          ? result.map(decorate)
          : decorate(result as Entry)
      },
    ])
  )
}

// Mark provenance at read time. Bind only unchanged text leaves and plain
// images, never a hard-coded string that happens to say the same thing.
export function annotate(html: string, page: Page) {
  const groups = new Map<
    string,
    {
      id: string
      target: Target
      doc: NonNullable<ReturnType<typeof documentFor>>
    }
  >()
  const inserts: { offset: number; text: string }[] = []
  function visit(node: DefaultTreeAdapterMap["node"]) {
    if ("tagName" in node) {
      if (node.tagName === "body")
        inserts.push({
          offset: node.sourceCodeLocation?.endTag?.startOffset ?? html.length,
          text: `<template data-fulldev-edit="${page.github ? "github" : "local"}"></template>`,
        })
      if (
        [
          "script",
          "noscript",
          "label",
          "summary",
          "option",
          "style",
          "head",
          "pre",
          "code",
          "a",
          "button",
          "textarea",
          "picture",
          "select",
          "template",
          "svg",
        ].includes(node.tagName)
      )
        return
      const img = node.tagName === "img"
      const child = node.childNodes[0]
      const raw = img
        ? node.attrs.find((a) => a.name === "src")?.value
        : node.childNodes.length === 1 && child && "value" in child
          ? child.value.trim()
          : undefined
      const match = raw?.match(tagPattern)
      const marker = match && page.markers.get(match[0])
      const tag = node.sourceCodeLocation?.startTag
      if (
        tag &&
        node.tagName !== "body" &&
        node.tagName !== "html" &&
        marker &&
        raw === marker.value + match[0] &&
        !!marker.field.choices === img &&
        !node.attrs.some((a) =>
          ["srcset", "contenteditable", "data-cms"].includes(a.name)
        )
      ) {
        const { key, entry, schema, field, value } = marker
        const path = entry.filePath!
        let group = groups.get(path)
        if (!group) {
          const source = page.source(path)
          if (!source) return
          const doc = documentFor(source, path)
          if (!doc) return
          // A schema refinement on an unchanged Astro image needs its
          // resolved metadata, even though its source is a relative path.
          function images(value: unknown, keys: string[]) {
            if (typeof value === "string") {
              const resolved = at(entry.data, keys.join("."))
              if (record(resolved) && "src" in resolved && "width" in resolved)
                marker!.images.set(value, resolved)
            } else if (record(value) || Array.isArray(value)) {
              for (const [name, child] of Object.entries(value))
                images(child, [...keys, name])
            }
          }
          images(doc.data, [])
          group = {
            id: crypto.randomUUID(),
            doc,
            target: { path, schema, digest: digest(source), fields: new Map() },
          }
          groups.set(path, group)
        }
        // Defaults, transforms and synthetic fields do not have a writable token.
        if (
          group.target.fields.has(key) ||
          group.doc.locate(key.split("."))?.value !== value
        )
          return
        group.target.fields.set(key, { ...field, value })
        const descriptor = encodeURIComponent(
          JSON.stringify({
            id: group.id,
            entry: entry.collection + " / " + entry.id,
            key,
            ...field,
          })
        )
        inserts.push({
          offset: tag.startOffset + 1 + node.tagName.length,
          text: ` data-fulldev-field="${descriptor}"`,
        })
      }
    }
    if ("childNodes" in node) node.childNodes.forEach(visit)
  }
  visit(parse(html, { sourceCodeLocationInfo: true }))
  for (const { id, target } of groups.values()) {
    if (!target.fields.size) continue
    page.targets.set(id, target)
    if (page.targets.size > 512)
      page.targets.delete(page.targets.keys().next().value!)
  }
  for (const { offset, text } of inserts.sort((a, b) => b.offset - a.offset))
    html = html.slice(0, offset) + text + html.slice(offset)
  return clean(html)
}

export const onRequest: MiddlewareHandler = async (_, next) => {
  const page = context.scope?.getStore()
  if (!page) return next()
  // Astro resolves and caches getStaticPaths props before middleware runs.
  // Never put request-local marks in those props.
  page.rendering = true
  try {
    const response = await next()
    if (!response.ok || !response.body) return response
    const type = response.headers.get("content-type") ?? ""
    if (!/^(?:text\/|application\/(?:json|xml|rss\+xml))/.test(type))
      return response
    const headers = new Headers(response.headers)
    headers.delete("content-length")
    headers.set("cache-control", "private, no-store")
    const content = await response.text()
    return new Response(
      type.startsWith("text/html") ? annotate(content, page) : clean(content),
      {
        headers,
        status: response.status,
      }
    )
  } finally {
    page.rendering = false
  }
}
