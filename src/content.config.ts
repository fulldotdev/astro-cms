import { glob } from "astro/loaders"
import { z } from "astro/zod"
import { defineCollection } from "astro:content"

import { globalSchema } from "@/schemas/global"
import { pageSchema } from "@/schemas/page"

export const collections = {
  shops: defineCollection({
    schema: z.object({
      title: z.string(),
      description: z.string(),
      image: z.string(),
    }),
    loader: glob({ pattern: "*.json", base: "src/content/shops" }),
  }),
  // src/content/pages/<path>.md renders at /<path>/ and index.md at the root.
  pages: defineCollection({
    loader: glob({ pattern: "**/*.md", base: "src/content/pages" }),
    schema: pageSchema,
  }),
  // One file per locale, such as nl.json and en.json.
  globals: defineCollection({
    loader: glob({ pattern: "*.json", base: "src/content/globals" }),
    schema: globalSchema,
  }),
}
