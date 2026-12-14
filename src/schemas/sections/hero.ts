import { z } from "astro/zod"
import type { SchemaContext } from "astro:content"

import { imageSchema, linkSchema } from "@/schemas/shared"

export const heroSchema = (ctx: SchemaContext) =>
  z.strictObject({
    title: z.string(),
    description: z.string(),
    badge: linkSchema.optional(),
    buttons: linkSchema.array(),
    image: imageSchema(ctx),
  })
