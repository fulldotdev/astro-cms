import { z } from "astro/zod"
import type { SchemaContext } from "astro:content"

import { baseSchema } from "@/schemas/pages/base"
import { imageSchema } from "@/schemas/shared"

export const articleSchema = (ctx: SchemaContext) =>
  baseSchema(ctx).extend({
    date: z.date(),
    updated: z.date().optional(),
    category: z.string(),
    author: z.strictObject({
      name: z.string(),
      image: ctx.image().optional(),
    }),
    image: imageSchema(ctx),
  })

export type ArticleSchema = z.infer<ReturnType<typeof articleSchema>>
