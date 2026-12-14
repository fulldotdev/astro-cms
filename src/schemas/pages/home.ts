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

// The homepage: its title, description and buttons above the editable
// example and the hint that says how to try it, then the clips in one viewer
// and its Markdown body with the first button again.
export const homeSchema = (ctx: SchemaContext) =>
  baseSchema(ctx).extend({
    buttons: linkSchema.array().min(1),
    hint: z.string(),
    clips: z.strictObject({
      title: z.string(),
      description: z.string(),
      items: clipSchema.array().min(1),
    }),
  })

export type HomeSchema = z.infer<ReturnType<typeof homeSchema>>
