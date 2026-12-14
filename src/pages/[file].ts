import type { APIRoute } from "astro"

import { redirectsSchema } from "@/schemas/redirect"
import { getMarkdownPages } from "@/lib/markdown"
import redirects from "@/content/redirects.json"

// Netlify's _redirects, from src/content/redirects.json, which fails the build
// when it breaks redirectsSchema, and the headers of
// the Markdown versions and llms.txt, which src/integrations/check-build.ts
// adds to Netlify's _headers.
export const getStaticPaths = () => [
  { params: { file: "_redirects" } },
  { params: { file: "_markdown-headers" } },
]

export const GET: APIRoute = async ({ params }) =>
  new Response(
    params.file === "_redirects"
      ? redirectsSchema
          .parse(redirects)
          .map(({ from, to, status }) => `${from} ${to} ${status}\n`)
          .join("")
      : (await getMarkdownPages())
          .map(
            ({ path, canonical }) =>
              `${new URL(path, import.meta.env.SITE).pathname}\n  Content-Type: text/markdown; charset=utf-8\n  Link: <${canonical}>; rel="canonical"\n`
          )
          .join("\n") +
          "\n/llms.txt\n  Content-Type: text/plain; charset=utf-8\n\n/llms-full.txt\n  Content-Type: text/plain; charset=utf-8\n"
  )
