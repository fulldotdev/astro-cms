import { z } from "astro/zod"
import type { SchemaContext } from "astro:content"

import { linkSchema } from "@/schemas/shared"

export const globalSchema = ({ image }: SchemaContext) =>
  z.strictObject({
    name: z.string(),
    description: z.string(),
    // The language's own name, such as Nederlands, for the language switch.
    languageName: z.string(),
    // Screen-reader text in the site's language.
    labels: z.strictObject({
      skipToContent: z.string(),
      navigation: z.string(),
      // The docs navigation in the sidebar and the menu.
      documentation: z.string(),
      github: z.string(),
      privateGithub: z.string(),
      theme: z.string(),
      search: z.strictObject({ label: z.string(), empty: z.string() }),
      menu: z.strictObject({
        label: z.string(),
        title: z.string(),
        description: z.string(),
      }),
    }),
    logo: z.strictObject({
      label: z.string(),
      href: z.string(),
      src: image().optional(),
    }),
    contact: z
      .strictObject({
        email: z.email().optional(),
        phone: z.string().optional(),
        address: z
          .strictObject({
            street: z.string(),
            postalCode: z.string(),
            city: z.string(),
            country: z.string().length(2),
          })
          .optional(),
      })
      .optional(),
    header: z.strictObject({
      navigation: linkSchema.array(),
      // The first is the header's button, which the menu lists too.
      buttons: linkSchema.array(),
    }),
    // Beside each guide from xl up, under its table of contents.
    docs: z
      .strictObject({
        callout: z
          .strictObject({ description: z.string(), button: linkSchema })
          .optional(),
      })
      .optional(),
    footer: z.strictObject({
      description: z.string(),
      columns: z
        .strictObject({ title: z.string(), links: linkSchema.array() })
        .array(),
      // The icon follows from the link; set icon to override it.
      socials: linkSchema
        .extend({ icon: z.string().optional() })
        .array()
        .optional(),
      copyright: z.string(),
    }),
  })
