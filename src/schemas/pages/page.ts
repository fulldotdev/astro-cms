import { z } from "astro/zod"
import type { SchemaContext } from "astro:content"

import { baseSchema } from "@/schemas/pages/base"
import { sectionSchema } from "@/schemas/section"

// A page is its sections in order. Without them, it is one content section:
// its title and body. Hero, content and contact each show the page's main
// heading, so a page has one of them.
const headings = new Set(["hero", "content", "contact"])

export const pageLayoutSchema = (ctx: SchemaContext) =>
  baseSchema(ctx).extend({
    sections: sectionSchema(ctx)
      .array()
      .refine(
        (sections) =>
          sections.filter(({ type }) => headings.has(type)).length === 1,
        "Use one hero, content or contact section: it shows the page's main heading."
      )
      .optional(),
  })

export type PageLayoutSchema = z.infer<ReturnType<typeof pageLayoutSchema>>
