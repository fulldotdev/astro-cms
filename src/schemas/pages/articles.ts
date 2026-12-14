import { z } from "astro/zod"
import type { SchemaContext } from "astro:content"

import { baseSchema } from "@/schemas/pages/base"

// An overview. It lists the article pages in its own folder.
export const articlesSchema = (ctx: SchemaContext) => baseSchema(ctx)

export type ArticlesSchema = z.infer<ReturnType<typeof articlesSchema>>
