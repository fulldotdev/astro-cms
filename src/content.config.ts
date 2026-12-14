import { glob } from "astro/loaders"
import { defineCollection } from "astro:content"

import { globalSchema } from "@/schemas/global"
import { pageSchema } from "@/schemas/page"
import { shopSchema } from "@/schemas/shop"

export const collections = {
  shops: defineCollection({
    schema: shopSchema,
    loader: glob({ pattern: "*.md", base: "src/content/shops" }),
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
