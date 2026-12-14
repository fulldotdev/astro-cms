import { z } from "astro/zod"
import type { SchemaContext } from "astro:content"

import { baseSchema } from "@/schemas/pages/base"
import { linkSchema } from "@/schemas/shared"

// The homepage: its title and description above the editable example, then
// its Markdown body beside the guides.
export const homeSchema = (ctx: SchemaContext) =>
  baseSchema(ctx).extend({
    buttons: linkSchema.array().min(1),
  })

export type HomeSchema = z.infer<ReturnType<typeof homeSchema>>
