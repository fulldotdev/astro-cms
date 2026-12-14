import { z } from "astro/zod"
import type { SchemaContext } from "astro:content"

import { contactSchema } from "@/schemas/sections/contact"
import { ctaSchema } from "@/schemas/sections/cta"
import { faqsSchema } from "@/schemas/sections/faqs"
import { featuresSchema } from "@/schemas/sections/features"
import { heroSchema } from "@/schemas/sections/hero"

// Each section type has a schema in src/schemas/sections and is drawn by
// src/layouts/sections.astro. A type names what the section
// is, not the block that draws it, so a site can change blocks without
// touching content. `content` is the page's own title and body.
export const sectionSchema = (ctx: SchemaContext) =>
  z.discriminatedUnion("type", [
    contactSchema.extend({ type: z.literal("contact") }),
    z.strictObject({ type: z.literal("content") }),
    ctaSchema(ctx).extend({ type: z.literal("cta") }),
    faqsSchema.extend({ type: z.literal("faqs") }),
    featuresSchema.extend({ type: z.literal("features") }),
    heroSchema(ctx).extend({ type: z.literal("hero") }),
  ])

export type SectionSchema = z.infer<ReturnType<typeof sectionSchema>>
