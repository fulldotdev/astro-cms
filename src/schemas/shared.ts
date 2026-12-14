import { z } from "astro/zod"
import type { SchemaContext } from "astro:content"

export const linkSchema = z.strictObject({
  label: z.string(),
  href: z.string(),
})

// A section with a heading: an anchor, so navigation can link to /#<id>,
// then its title, description and buttons.
export const headedSchema = z.strictObject({
  id: z.string().meta({ readOnly: true }).optional(),
  title: z.string(),
  description: z.string(),
  buttons: linkSchema.array().optional(),
})

export const imageSchema = ({ image }: SchemaContext) =>
  z.strictObject({
    src: image(),
    alt: z.string(),
  })

// A page's <title> and meta description are its seo title and description,
// or else its own, so each has the length search results show in full. The
// CMS shows these limits while editing.
export const titleSchema = z.string().min(15).max(60)
export const descriptionSchema = z.string().min(50).max(160)

export const seoSchema = (ctx: SchemaContext) =>
  z.strictObject({
    title: titleSchema.optional(),
    description: descriptionSchema.optional(),
    image: imageSchema(ctx).optional(),
    canonical: z.string().optional(),
    noindex: z.boolean().optional(),
  })
