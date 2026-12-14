import { z } from "astro/zod"

// The page's title and body beside a contact form.
export const contactSchema = z.strictObject({
  form: z.strictObject({
    // Netlify Forms groups submissions by this name.
    name: z.string().meta({ readOnly: true }),
    // The page a visitor sees after sending, for example /bedankt/.
    action: z.string().meta({ readOnly: true }),
    nameLabel: z.string(),
    emailLabel: z.string(),
    phoneLabel: z.string().optional(),
    messageLabel: z.string(),
    submitLabel: z.string(),
  }),
})
