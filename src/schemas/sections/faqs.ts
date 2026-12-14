import { z } from "astro/zod"

import { headedSchema } from "@/schemas/shared"

export const faqsSchema = headedSchema.extend({
  faqs: z.strictObject({ question: z.string(), answer: z.string() }).array(),
})
