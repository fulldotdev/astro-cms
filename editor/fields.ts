import { z } from "astro/zod"

export type Field = { min?: number; max?: number; choices?: string[] }
type Shape = {
  type?: string | string[]
  properties?: Record<string, Shape>
  items?: Shape
  anyOf?: Shape[]
  oneOf?: Shape[]
  const?: unknown
  enum?: string[]
  readOnly?: boolean
  format?: string
  minLength?: number
  maxLength?: number
}

export function record(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === "object" && !Array.isArray(value)
}

const reserved =
  /^(?:id|slug|author|date|published|publishedAt|updatedAt|href|src|url|path|icon|class|type|layout|locale|translationKey|__proto__|constructor|prototype)$/i
const image = /^\/(?!\/)[^?#\s]+\.(?:avif|gif|jpe?g|png|svg|webp)$/i

// Describe only actual, directly editable leaves. The original Zod schema
// still runs on the whole proposed entry, including custom refinements.
export function fieldsFor(schema: z.ZodType, data: unknown) {
  const fields: Record<string, Field> = Object.create(null)
  const shape = z.toJSONSchema(schema, {
    io: "input",
    unrepresentable: "any",
  }) as Shape
  function visit(node: Shape | undefined, value: unknown, path: string[]) {
    if (!node || node.readOnly || node.const !== undefined) return
    const variants = node.oneOf ?? node.anyOf
    if (variants) {
      const match = variants.filter((branch) => {
        if (record(value))
          return (
            branch.type === "object" &&
            Object.entries(branch.properties ?? {}).every(
              ([key, field]) =>
                field.const === undefined || field.const === value[key]
            )
          )
        return branch.type === (Array.isArray(value) ? "array" : typeof value)
      })
      if (match.length === 1) visit(match[0], value, path)
      return
    }
    if (record(value)) {
      for (const [key, child] of Object.entries(node.properties ?? {})) {
        if (
          /^[a-z_][\w-]*$/i.test(key) &&
          !reserved.test(key) &&
          Object.hasOwn(value, key)
        )
          visit(child, value[key], [...path, key])
      }
    } else if (Array.isArray(value)) {
      value.forEach((item, index) =>
        visit(node.items, item, [...path, String(index)])
      )
    } else if (
      (node.type === "string" ||
        (Array.isArray(node.type) && node.type.includes("string"))) &&
      !node.format &&
      typeof value === "string" &&
      value &&
      value === value.trim() &&
      !/^\d{4}-\d{2}-\d{2}(?:T|$)/.test(value) &&
      !/[\r\n]/.test(value)
    ) {
      const field: Field = {}
      if (node.enum) {
        if (
          node.enum.length < 2 ||
          !node.enum.includes(value) ||
          !node.enum.every((item) => image.test(item))
        )
          return
        field.choices = node.enum
      } else if (/^(?:\/|[\w+.-]+:\/)\S*$/.test(value)) return
      if (node.minLength !== undefined) field.min = node.minLength
      if (node.maxLength !== undefined) field.max = node.maxLength
      fields[path.join(".")] = field
    }
  }
  visit(shape, data, [])
  return fields
}

export function at(data: unknown, key: string) {
  return key
    .split(".")
    .reduce<unknown>(
      (parent, part) =>
        (record(parent) || Array.isArray(parent)) && Object.hasOwn(parent, part)
          ? Reflect.get(parent, part)
          : undefined,
      data
    )
}
