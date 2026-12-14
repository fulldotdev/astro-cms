import { z } from "astro/zod"
import type { SchemaContext } from "astro:content"

import { descriptionSchema, seoSchema, titleSchema } from "@/schemas/shared"

// Fields every page type shares. Page types extend this schema.
export const baseSchema = (ctx: SchemaContext) =>
  z.strictObject({
    draft: z.boolean().default(false),
    title: titleSchema,
    description: descriptionSchema,
    seo: seoSchema(ctx).optional(),
    // Pages with the same key are translations of each other. The language
    // switch and hreflang links follow it.
    translationKey: z.string().optional(),
  })

export type BaseSchema = z.infer<ReturnType<typeof baseSchema>>
