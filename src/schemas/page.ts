import { z } from "astro/zod"
import type { SchemaContext } from "astro:content"

import { articleSchema } from "@/schemas/pages/article"
import { articlesSchema } from "@/schemas/pages/articles"
import { docsSchema } from "@/schemas/pages/docs"
import { homeSchema } from "@/schemas/pages/home"
import { pageLayoutSchema } from "@/schemas/pages/page"

// Each page type pairs a schema in src/schemas/pages with a layout of the
// same name in src/layouts. Frontmatter `type` selects both.
export const pageSchema = (ctx: SchemaContext) =>
  z.discriminatedUnion("type", [
    homeSchema(ctx).extend({ type: z.literal("home") }),
    docsSchema(ctx).extend({ type: z.literal("docs") }),
    articleSchema(ctx).extend({ type: z.literal("article") }),
    articlesSchema(ctx).extend({ type: z.literal("articles") }),
    pageLayoutSchema(ctx).extend({ type: z.literal("page") }),
  ])
