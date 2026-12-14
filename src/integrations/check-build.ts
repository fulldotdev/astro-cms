import { execSync } from "node:child_process"
import { existsSync } from "node:fs"
import {
  copyFile,
  mkdir,
  readdir,
  readFile,
  unlink,
  writeFile,
} from "node:fs/promises"
import type { AstroIntegration } from "astro"

// Adds the Markdown headers to Netlify's _headers and verifies the Markdown
// exports and redirects, then publishes the content schemas and the Netlify
// commit for Fulldev Sites. Generic dist validation runs after Astro finishes.
export default function checkBuild(): AstroIntegration {
  return {
    name: "check-build",
    hooks: {
      // src/pages/[file].ts writes _redirects from src/content/redirects.json,
      // and one in public would silently replace it or be replaced.
      "astro:build:start": () => {
        if (existsSync("public/_redirects"))
          throw new Error(
            "Move public/_redirects into src/content/redirects.json."
          )
      },
      "astro:build:done": async ({ dir }) => {
        // src/pages/[file].ts renders them to _markdown-headers. They go after
        // any public/_headers, which a site may add.
        const fragment = new URL("_markdown-headers", dir)
        const target = new URL("_headers", dir)
        const existing = await readFile(target, "utf8").catch(
          (error: NodeJS.ErrnoException) => {
            if (error.code === "ENOENT") return ""
            throw error
          }
        )
        await writeFile(
          target,
          existing.replace(/\n*$/, existing ? "\n\n" : "") +
            (await readFile(fragment, "utf8"))
        )
        await unlink(fragment)
        execSync(
          "node --test scripts/markdown.test.ts scripts/redirects.test.ts",
          {
            stdio: "inherit",
          }
        )
        // The input schema of each content collection, which Astro writes to
        // .astro/collections/, at /.well-known/content-schemas/<name>.json:
        // the Fulldev CMS builds its editor fields and checks from it.
        const schemas = new URL(".well-known/content-schemas/", dir)
        await mkdir(schemas, { recursive: true })
        for (const file of await readdir(".astro/collections"))
          if (file.endsWith(".schema.json"))
            await copyFile(
              `.astro/collections/${file}`,
              new URL(file.replace(/\.schema\.json$/, ".json"), schemas)
            )
        // The commit of a Netlify build, from which Fulldev Sites tells that
        // a publish is live.
        const revision = process.env.COMMIT_REF ?? ""
        if (!/^[0-9a-f]{40}$/.test(revision)) return
        await writeFile(
          new URL(".well-known/build.json", dir),
          JSON.stringify({ revision }) + "\n"
        )
      },
    },
  }
}
