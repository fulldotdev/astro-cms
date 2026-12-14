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
      menu: z.strictObject({
        label: z.string(),
        title: z.string(),
        description: z.string(),
        closeLabel: z.string(),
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
      // Links with sub pages open a mega menu, a card per sub page with
      // its icon and the meta description of that page.
      navigation: linkSchema
        .extend({
          links: linkSchema
            .extend({ icon: z.string().optional() })
            .array()
            .optional(),
        })
        .array(),
      buttons: linkSchema
        .extend({
          icon: z.string().optional(),
          // _blank opens the link in a new tab.
          target: z.enum(["_self", "_blank"]).optional(),
        })
        .array(),
    }),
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
