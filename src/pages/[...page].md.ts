import type { APIRoute, GetStaticPaths } from "astro"

import { getMarkdown, getMarkdownPages } from "@/lib/markdown"

// The Markdown version of every indexed page. /index.md is the homepage.
// Pages marked seo.noindex get none, so their path is a 404.
export const getStaticPaths = (async () =>
  (await getMarkdownPages()).map(({ page, path }) => ({
    params: { page: path.slice(1, -3) },
    props: { page },
  }))) satisfies GetStaticPaths

export const GET: APIRoute = async ({ props }) =>
  new Response(await getMarkdown(props.page), {
    headers: { "Content-Type": "text/markdown; charset=utf-8" },
  })
