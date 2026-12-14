import { AsyncLocalStorage } from "node:async_hooks"
import {
  existsSync,
  readFileSync,
  realpathSync,
  renameSync,
  writeFileSync,
  statSync,
  unlinkSync,
} from "node:fs"
import { join, resolve } from "node:path"
import { fileURLToPath } from "node:url"
import type { AstroIntegration } from "astro"

import { localRequest } from "./access.ts"
import type { Repository } from "./branch.js"
import { branch } from "./branch.ts"
import { context, type Page } from "./server.ts"
import { digest, revise, type Target } from "./source.ts"

export default function cms(
  options: { github?: Repository } = {}
): AstroIntegration {
  let root = ""
  const targets = new Map<string, Target>()
  return {
    name: "@fulldotdev/cms",
    hooks: {
      "astro:config:setup"({
        command,
        config,
        updateConfig,
        addMiddleware,
        injectScript,
      }) {
        if (command !== "dev") return
        root = realpathSync(fileURLToPath(config.root))
        const src = realpathSync(fileURLToPath(config.srcDir)) + "/"
        const schema = ["ts", "js", "mts", "mjs"]
          .map((ext) => join(src, "content.config." + ext))
          .find((f) => existsSync(f))
        if (!schema) return
        const runtime = fileURLToPath(new URL("./server.js", import.meta.url))
        const client = fileURLToPath(new URL("./client.js", import.meta.url))
        const wrapper = "\0fulldev:collections"
        addMiddleware({ order: "post", entrypoint: runtime })
        // A full document gives each edit session its own entry bindings and
        // lets the browser protect unsaved changes on ClientRouter sites.
        injectScript(
          "page",
          `
          document.addEventListener("astro:before-preparation", event => {
            if (event.from.searchParams.has("edit") || event.to.searchParams.has("edit")) event.preventDefault()
          })
          if (document.querySelector("template[data-fulldev-edit]")) import(${JSON.stringify(client)})
        `
        )
        updateConfig({
          vite: {
            plugins: [
              {
                name: "fulldev:collections",
                enforce: "pre",
                resolveId: {
                  order: "pre",
                  handler(id, importer) {
                    const from = importer?.split("?")[0]
                    if (
                      id === "astro:content" &&
                      from?.startsWith(src) &&
                      from !== schema
                    )
                      return wrapper
                  },
                },
                load(id) {
                  if (id !== wrapper) return
                  return [
                    'export * from "astro:content"',
                    'import * as real from "astro:content"',
                    `import { wrap } from ${JSON.stringify(runtime)}`,
                    `import { collections } from ${JSON.stringify(schema)}`,
                    "export const { getEntry, getEntries, getCollection } = wrap(real, () => collections)",
                  ].join("\n")
                },
              },
            ],
          },
        })
      },
      "astro:server:setup"({ server }) {
        if (!root) return
        const scope = (context.scope ??= new AsyncLocalStorage<Page>())
        server.middlewares.use((req, res, next) => {
          const url = URL.parse(req.url ?? "/", "http://localhost")
          if (!url) return next()
          const action = url.pathname.startsWith("/__fulldev-cms/")
          if (
            !action &&
            (req.method !== "GET" || !url.searchParams.has("edit"))
          )
            return next()
          function finish(status: number) {
            res.statusCode = status
            res.setHeader("Cache-Control", "no-store")
            res.end()
          }
          if (!localRequest(req, action)) return action ? finish(403) : next()
          if (!action) {
            return scope.run(
              {
                github: !!options.github,
                rendering: false,
                source(path) {
                  const file = resolve(root, path)
                  if (
                    !file.startsWith(root + "/") ||
                    !existsSync(file) ||
                    realpathSync(file) !== file
                  )
                    return
                  return readFileSync(file, "utf8")
                },
                markers: new Map(),
                targets,
              },
              next
            )
          }
          const tokenId = url.pathname.slice("/__fulldev-cms/".length)
          const target = targets.get(tokenId)
          if (!target) return finish(409)
          void save(target).catch(() => finish(400))
          async function save(target: Target) {
            const chunks: Buffer[] = []
            let size = 0
            for await (const part of req) {
              size += part.length
              if (size > 65536) return finish(413)
              chunks.push(part)
            }
            const changes: unknown = JSON.parse(
              Buffer.concat(chunks).toString("utf8")
            )
            if (options.github) {
              const token = process.env.FULLDEV_CMS_GITHUB_TOKEN
              if (!token) return finish(403)
              const response = await branch(
                options.github,
                target.path,
                token,
                (source) => revise(source, target, changes)
              )
              res.statusCode = response.status
              res.setHeader("Content-Type", "application/json")
              res.setHeader("Cache-Control", "no-store")
              res.end(await response.text())
              return
            }
            if (targets.get(tokenId) !== target) return finish(409)
            const path = resolve(root, target.path)
            if (!path.startsWith(root + "/") || realpathSync(path) !== path)
              return finish(403)
            const source = readFileSync(path, "utf8")
            const result = await revise(source, target, changes)
            if (typeof result === "number") return finish(result)
            if (
              realpathSync(path) !== path ||
              readFileSync(path, "utf8") !== source
            )
              return finish(409)
            const staged = path + "." + crypto.randomUUID() + ".tmp"
            writeFileSync(staged, result, {
              flag: "wx",
              mode: statSync(path).mode,
            })
            try {
              renameSync(staged, path)
            } catch (error) {
              unlinkSync(staged)
              throw error
            }
            // Advance this editor only. Older tabs must still conflict.
            const id = crypto.randomUUID()
            for (const [key, value] of Object.entries(
              changes as Record<string, string>
            ))
              target.fields.get(key)!.value = value
            target.digest = digest(result)
            targets.delete(tokenId)
            targets.set(id, target)
            res.setHeader("Content-Type", "application/json")
            res.setHeader("Cache-Control", "no-store")
            res.end(JSON.stringify({ id }))
          }
        })
      },
    },
  }
}
