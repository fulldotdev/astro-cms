import { createHash } from "node:crypto"
import type { z } from "astro/zod"
import {
  applyEdits,
  parseTree,
  type Edit,
  type Node,
  type ParseError,
} from "jsonc-parser"
import { isScalar, parseDocument } from "yaml"

import { at, record, type Field } from "./fields.ts"

export const digest = (source: string) =>
  createHash("sha256").update(source).digest("hex")
export type Target = {
  digest?: string
  schema: z.ZodType
  path: string
  fields: Map<string, Field & { value: string }>
}

function jsonNode(root: Node, parts: string[]) {
  let node: Node | undefined = root
  for (const part of parts) {
    if (node?.type === "array") node = node.children?.[Number(part)]
    else {
      const matches: Node[] | undefined = node?.children?.filter(
        (prop) => prop.children?.[0].value === part
      )
      if (matches?.length !== 1) return
      node = matches[0].children?.[1]
    }
  }
  if (node?.type === "string")
    return { value: node.value, offset: node.offset, length: node.length }
}

export function documentFor(source: string, path: string) {
  if (path.endsWith(".json")) {
    const errors: ParseError[] = []
    const root = parseTree(source, errors, { disallowComments: true })
    if (errors.length || root?.type !== "object") return
    return {
      data: JSON.parse(source) as unknown,
      locate: (parts: string[]) => jsonNode(root, parts),
    }
  }
  const frontmatter =
    /^(\uFEFF?---[ \t]*\r?\n)([\s\S]*?)\r?\n---[ \t]*(?:\r?\n|$)/.exec(source)
  if (!frontmatter) return
  const doc = parseDocument(frontmatter[2], {
    customTags: ["timestamp"],
    merge: true,
  })
  if (doc.errors.length || doc.warnings.length) return
  let data: unknown
  try {
    data = doc.toJS({ maxAliasCount: 0 })
  } catch {
    return
  }
  return {
    data,
    locate(parts: string[]) {
      const node = doc.getIn(parts, true)
      if (
        !isScalar(node) ||
        !node.range ||
        node.anchor ||
        node.tag ||
        node.type?.startsWith("BLOCK")
      )
        return
      const [start, end] = node.range
      return {
        value: node.value,
        offset: frontmatter[1].length + start,
        length: end - start,
      }
    },
  }
}

// Never serialize the entire entry. Keep comments, Markdown, numeric ids
// beyond Number.MAX_SAFE_INTEGER and all other source bytes intact.
export async function revise(source: string, target: Target, changes: unknown) {
  if (!record(changes) || !Object.keys(changes).length) return 422
  if (target.digest && digest(source) !== target.digest) return 409
  const doc = documentFor(source, target.path)
  if (!doc) return 422
  const edits: Edit[] = []
  for (const [key, value] of Object.entries(changes)) {
    const field = target.fields.get(key)
    if (
      !field ||
      typeof value !== "string" ||
      value !== value.trim() ||
      !value ||
      /[\r\n]/.test(value) ||
      value.includes("\0") ||
      (field.choices && !field.choices.includes(value))
    )
      return 422
    const token = doc.locate(key.split("."))
    if (!token || token.value !== field.value) return 409
    if (value !== token.value)
      edits.push({
        offset: token.offset,
        length: token.length,
        content: JSON.stringify(value),
      })
  }
  if (!edits.length) return 422
  const result = applyEdits(source, edits)
  const updated = documentFor(result, target.path)
  if (!updated) return 422
  const checked = await target.schema.safeParseAsync(updated.data)
  if (
    !checked.success ||
    Object.entries(changes).some(
      ([key, value]) => at(checked.data, key) !== value
    )
  )
    return 422
  return result
}
