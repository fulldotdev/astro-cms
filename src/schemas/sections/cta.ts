import { z } from "astro/zod"
import type { SchemaContext } from "astro:content"

import { headedSchema, imageSchema } from "@/schemas/shared"

export const ctaSchema = (ctx: SchemaContext) =>
  headedSchema.extend({
    features: z.string().array().optional(),
    image: imageSchema(ctx).optional(),
  })
