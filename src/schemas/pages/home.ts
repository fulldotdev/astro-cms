import { z } from "astro/zod"
import type { SchemaContext } from "astro:content"

import { baseSchema } from "@/schemas/pages/base"
import { linkSchema } from "@/schemas/shared"

// The description serves as the text alternative for both recording sizes.
const clipSchema = z.strictObject({
  label: z.string(),
  description: z.string(),
  src: z.string(),
  poster: z.string(),
  link: linkSchema,
})

export const homeSchema = (ctx: SchemaContext) =>
  baseSchema(ctx).extend({
    start: linkSchema,
    hint: z.string(),
    clips: clipSchema.array().min(1),
  })

export type HomeSchema = z.infer<ReturnType<typeof homeSchema>>
