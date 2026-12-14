import { z } from "astro/zod"
import type { SchemaContext } from "astro:content"

import { baseSchema } from "@/schemas/pages/base"

export const docsSchema = (ctx: SchemaContext) =>
  baseSchema(ctx).extend({
    label: z.string(),
    order: z.number().int(),
  })

export type DocsSchema = z.infer<ReturnType<typeof docsSchema>>
