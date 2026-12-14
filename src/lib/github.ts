import preview from "@/content/github.json"

// Anonymous builds cannot read a private repo. Fall back to the last verified
// GitHub response. The token stays on the build host.
export const githubRepo = preview.full_name

export const github = fetch(`https://api.github.com/repos/${githubRepo}`, {
  signal: AbortSignal.timeout(3000),
  headers: process.env.GITHUB_TOKEN
    ? { Authorization: `Bearer ${process.env.GITHUB_TOKEN}` }
    : undefined,
})
  .then(async (response) => {
    if (!response.ok) return preview
    const data = await response.json()
    return typeof data?.stargazers_count === "number"
      ? (data as typeof preview)
      : preview
  })
  .catch(() => preview)
