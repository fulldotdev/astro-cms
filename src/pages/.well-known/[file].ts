import type { APIRoute } from "astro"

import { getGlobal, locales } from "@/lib/content"

// security.txt (RFC 9116): whom to tell about a vulnerability, the contact
// email. A site without one publishes none.
export const getStaticPaths = async () => {
  const email = (await getGlobal()).contact?.email
  return email ? [{ params: { file: "security.txt" }, props: { email } }] : []
}

export const GET: APIRoute = ({ props, site }) => {
  const expires = new Date()
  expires.setFullYear(expires.getFullYear() + 1)
  return new Response(
    `Contact: mailto:${props.email}\nExpires: ${expires.toISOString()}\nCanonical: ${new URL(".well-known/security.txt", site)}\nPreferred-Languages: ${locales.join(", ")}\n`
  )
}
