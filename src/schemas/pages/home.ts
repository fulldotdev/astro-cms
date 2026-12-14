import { z } from "astro/zod"
import type { SchemaContext } from "astro:content"

import { baseSchema } from "@/schemas/pages/base"
import { linkSchema } from "@/schemas/shared"

// The desktop and phone recordings show the same edit. The description
// and the changed line also serve as the text alternative.
const clipSchema = z.strictObject({
  label: z.string(),
  description: z.string(),
  src: z.string(),
  poster: z.string(),
  file: z.string(),
  before: z.string(),
  after: z.string(),
})

export const homeSchema = (ctx: SchemaContext) =>
  baseSchema(ctx).extend({
    start: linkSchema,
    hint: z.string(),
    clips: z.strictObject({
      title: z.string(),
      description: z.string(),
      items: clipSchema.array().min(1),
    }),
  })

export type HomeSchema = z.infer<ReturnType<typeof homeSchema>>
