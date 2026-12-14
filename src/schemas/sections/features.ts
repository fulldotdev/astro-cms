import { z } from "astro/zod"

import { headedSchema, linkSchema } from "@/schemas/shared"

export const featuresSchema = headedSchema.extend({
  features: z
    .strictObject({
      title: z.string(),
      description: z.string(),
      icon: z.string(),
      link: linkSchema.optional(),
    })
    .array(),
})
