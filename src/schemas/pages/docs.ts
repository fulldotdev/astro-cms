import { z } from "astro/zod"
import type { SchemaContext } from "astro:content"

import { baseSchema } from "@/schemas/pages/base"

export const docsSchema = (ctx: SchemaContext) =>
  baseSchema(ctx).extend({
    // The name of the page in the docs navigation, search and pagination.
    label: z.string(),
    // A shared grouping key must stay identical across entries in edit mode.
    group: z.string().meta({ readOnly: true }),
    order: z.number().int(),
  })

export type DocsSchema = z.infer<ReturnType<typeof docsSchema>>
