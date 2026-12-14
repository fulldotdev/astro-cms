import { randomUUID } from "node:crypto"
import { applyEdits, parseTree, type Edit, type ParseError } from "jsonc-parser"

type Config = {
  origin: string
  repository: string
  base: string
  path: string
  fields: Record<string, number | readonly string[]>
  onGitHubError?: (failure: {
    operation: string
    status: number | null
  }) => void
  // Must verify the session's access to this document. Return the user's
  // GitHub token, or null when the user isn't allowed to edit.
  authorize: (request: Request) => Promise<string | null>
}

const record = (value: unknown): value is Record<string, unknown> =>
  !!value && typeof value === "object" && !Array.isArray(value)

function failure(status: number) {
  return new Response(null, {
    status,
    headers: { "Cache-Control": "no-store" },
  })
}

// Prepare all Git objects first. The sole visible write is creating a new
// draft ref, never moving a branch the owner or another editor works on.
export async function createDraft(
  request: Request,
  config: Config
): Promise<Response> {
  if (request.method !== "POST") return failure(405)
  const origin = URL.parse(config.origin)
  if (
    !origin ||
    !["http:", "https:"].includes(origin.protocol) ||
    origin.origin !== config.origin
  )
    return failure(500)
  if (request.headers.get("origin") !== config.origin) return failure(403)
  if (
    request.headers.get("content-type")?.split(";")[0].trim().toLowerCase() !==
    "application/json"
  )
    return failure(415)
  const { repository, base, path, fields } = config
  if (
    !/^[\w.-]+\/[\w.-]+$/.test(repository) ||
    !/^src\/content\/(?:[\w-]+\/)*[\w-]+\.json$/.test(path) ||
    !/^[\w./-]+$/.test(base) ||
    base.includes("..") ||
    base.startsWith("/") ||
    base.endsWith("/")
  )
    return failure(500)
  const token = await config.authorize(request)
  if (!token) return failure(403)
  if (!request.body) return failure(400)
  const reader = request.body.getReader()
  const chunks: Uint8Array[] = []
  let size = 0
  while (true) {
    const next = await reader.read()
    if (next.done) break
    size += next.value.length
    if (size > 65536) {
      await reader.cancel()
      return failure(413)
    }
    chunks.push(next.value)
  }
  let input: unknown
  try {
    input = JSON.parse(Buffer.concat(chunks).toString("utf8"))
  } catch {
    return failure(400)
  }
  if (!record(input) || !record(input.before) || !record(input.after))
    return failure(400)
  const { before, after } = input
  const keys = Object.keys(fields)
  if (
    keys.length !== Object.keys(before).length ||
    keys.length !== Object.keys(after).length
  )
    return failure(422)
  for (const key of keys) {
    const value = after[key]
    const rule = fields[key]
    if (
      !Object.hasOwn(after, key) ||
      !Object.hasOwn(before, key) ||
      typeof before[key] !== "string" ||
      typeof value !== "string" ||
      !value.trim() ||
      value !== value.trim() ||
      /[\r\n]/.test(value) ||
      (value.includes("\u00a0") && value !== before[key]) ||
      key === "__proto__"
    )
      return failure(422)
    if (typeof rule === "number" ? value.length > rule : !rule.includes(value))
      return failure(422)
  }
  if (keys.every((key) => before[key] === after[key])) return failure(422)

  let operation = ""
  let status: number | null = null
  async function github(route: string, body?: object) {
    operation = route
      .split("/")
      .slice(0, route.startsWith("git/") ? 2 : 1)
      .join("/")
    status = null
    const res = await fetch(
      `https://api.github.com/repos/${repository}/${route}`,
      {
        method: body ? "POST" : "GET",
        redirect: "error",
        signal: AbortSignal.timeout(15000),
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: "application/vnd.github+json",
          "Content-Type": "application/json",
        },
        body: body ? JSON.stringify(body) : undefined,
      }
    )
    status = res.status
    if (!res.ok) throw new Error("GitHub draft request failed")
    return res.json()
  }
  try {
    const head = await github(`commits/${encodeURIComponent(base)}`)
    const file = await github(`contents/${path}?ref=${head.sha}`)
    if (
      file.type !== "file" ||
      file.encoding !== "base64" ||
      file.path !== path
    )
      return failure(422)
    const source = Buffer.from(file.content, "base64").toString("utf8")
    // Replace only the named string tokens. Re-serializing a whole entry
    // can round large numeric IDs or rewrite untouched formatting.
    const errors: ParseError[] = []
    const root = parseTree(source, errors, { disallowComments: true })
    if (errors.length || root?.type !== "object") return failure(422)
    const edits: Edit[] = []
    for (const key of keys) {
      const matches = root.children?.filter(
        (prop) => prop.children?.[0].value === key
      )
      if (matches?.length !== 1) return failure(409)
      const node = matches[0].children?.[1]
      if (node?.type !== "string" || node.value !== before[key])
        return failure(409)
      if (node.value !== after[key])
        edits.push({
          offset: node.offset,
          length: node.length,
          content: JSON.stringify(after[key]),
        })
    }
    const content = applyEdits(source, edits)
    const tree = await github("git/trees", {
      base_tree: head.commit.tree.sha,
      tree: [{ path, mode: "100644", type: "blob", content }],
    })
    const commit = await github("git/commits", {
      message: `Update ${path}`,
      tree: tree.sha,
      parents: [head.sha],
    })
    const branch = `cms/${randomUUID()}`
    await github("git/refs", { ref: `refs/heads/${branch}`, sha: commit.sha })
    return Response.json(
      {
        compare: `https://github.com/${repository}/compare/${base}...${branch}?expand=1`,
      },
      { status: 201, headers: { "Cache-Control": "no-store" } }
    )
  } catch {
    config.onGitHubError?.({ operation, status })
    return failure(502)
  }
}
