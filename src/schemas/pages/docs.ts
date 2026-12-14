import { z } from "astro/zod"
import type { SchemaContext } from "astro:content"

import { baseSchema } from "@/schemas/pages/base"

export const docsSchema = (ctx: SchemaContext) =>
  baseSchema(ctx).extend({
    // The name of the page in the docs navigation, search and pagination.
    label: z.string(),
    // The group the navigation lists it under. Groups follow the order of
    // their first page.
    group: z.string(),
    order: z.number().int(),
  })

export type DocsSchema = z.infer<ReturnType<typeof docsSchema>>
