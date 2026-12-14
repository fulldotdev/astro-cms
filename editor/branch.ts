import { randomUUID } from "node:crypto"

export type Repository = {
  repository: string
  base: string
  directory?: string
  onGitHubError?: (failure: {
    operation: string
    status: number | null
  }) => void
}

export function failure(status: number) {
  return new Response(null, {
    status,
    headers: { "Cache-Control": "no-store" },
  })
}

// Prepare all Git objects first. The sole visible write is creating a new
// draft ref, never moving a branch the owner or another editor works on.
export async function branch(
  config: Repository,
  entryPath: string,
  token: string,
  change: (source: string) => Promise<string | number> | string | number
) {
  const { repository, base, directory } = config
  if (
    !/^[\w.-]+\/[\w.-]+$/.test(repository) ||
    (directory !== undefined && !/^[\w-]+(?:\/[\w-]+)*$/.test(directory)) ||
    !/^[\w./-]+$/.test(base) ||
    base.includes("..") ||
    base.startsWith("/") ||
    base.endsWith("/") ||
    !/^(?:src\/)?content\/(?:[\w.-]+\/)*[\w.-]+\.(?:md|json)$/.test(
      entryPath
    ) ||
    entryPath.split("/").some((part) => part === ".." || part === ".")
  )
    return failure(500)
  const path = directory ? `${directory}/${entryPath}` : entryPath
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
    const content = await change(source)
    if (typeof content === "number") return failure(content)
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
