import { z } from "astro/zod"

export const shopSchema = z.object({
  title: z.string().min(1).max(80),
  description: z.string().min(1).max(240),
  image: z.enum(["/city-bike.svg", "/touring-bike.svg"]),
})
