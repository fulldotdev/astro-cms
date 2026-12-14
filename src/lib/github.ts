import preview from "@/content/github.json"

// Keep the last known star count when the public API is unavailable.
export const githubRepo = preview.full_name

export const github = fetch(`https://api.github.com/repos/${githubRepo}`, {
  signal: AbortSignal.timeout(3000),
})
  .then(async (response) => {
    if (!response.ok) return preview
    const data = await response.json()
    return typeof data?.stargazers_count === "number"
      ? (data as typeof preview)
      : preview
  })
  .catch(() => preview)
