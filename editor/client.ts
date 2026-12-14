import { comparison, edit, type Draft } from "./editor.ts"
import type { Field } from "./fields.ts"
import { toolbar } from "./toolbar.ts"

type Descriptor = Field & { id: string; entry: string; key: string }
const groups = new Map<string, HTMLElement[]>()
const info = new Map<HTMLElement, Descriptor>()
for (const node of document.querySelectorAll<HTMLElement>(
  "[data-fulldev-field]"
)) {
  if (
    node.children.length ||
    node.closest("picture,noscript,button,a,summary,label") ||
    node.hasAttribute("srcset")
  )
    continue
  const field: Descriptor = JSON.parse(
    decodeURIComponent(node.dataset.fulldevField!)
  )
  node.dataset.cms = field.key
  info.set(node, field)
  const fields = groups.get(field.id) ?? []
  fields.push(node)
  groups.set(field.id, fields)
}
const style = document.createElement("style")
style.textContent = `
astro-dev-toolbar{display:none!important}
[data-fulldev-field] {outline:1px dashed #2563eb;outline-offset:4px;min-block-size:1lh;overflow-wrap:anywhere}
[data-fulldev-field]:focus {outline:2px solid #2563eb}
[data-fulldev-field][aria-invalid=true] {outline-color:#dc2626}
[data-fulldev-field][inert] {outline:none}
[data-fulldev-field]+[data-cms-change] {display:block;margin:12px auto;padding:6px 12px;border-radius:20px;color:white;background:#1d4ed8;font:500 14px/20px system-ui;cursor:pointer}
[data-fulldev-field]+[data-cms-change]:disabled{opacity:.5;cursor:default}
`
document.head.append(style)

const revisions = new Map<string, string>()
const editors = new Map<string, ReturnType<typeof edit>>()
let active = ""
let pending: Record<string, string> = {}
let busy = false
let invalid = false
const comparisons = new Map<string, string>()
let submitted = ""
const fingerprint = () => JSON.stringify([active, pending])
const github =
  document.querySelector<HTMLElement>("template[data-fulldev-edit]")?.dataset
    .fulldevEdit === "github"
const bar = toolbar({
  github,
  reset: () => editors.get(active)?.reset(),
  save: () => void save(),
})

function protect(event: BeforeUnloadEvent) {
  event.preventDefault()
}
function display(message: string) {
  const dirty = Object.keys(pending).length > 0 && fingerprint() !== submitted
  if (dirty) window.addEventListener("beforeunload", protect)
  else window.removeEventListener("beforeunload", protect)
  for (const [id, nodes] of groups) {
    for (const node of nodes) {
      node.inert = busy || (dirty && id !== active)
      const button = node.nextElementSibling
      if (
        button instanceof HTMLButtonElement &&
        button.hasAttribute("data-cms-change")
      )
        button.disabled = node.inert
    }
  }
  const first = groups.get(active)?.[0]
  bar.update({
    entry: first ? info.get(first)!.entry : "",
    message,
    dirty,
    busy,
    invalid,
    resettable: Object.keys(pending).length > 0,
    compare: comparisons.get(active),
  })
}
function changed(id: string, { before, after }: Draft) {
  const changes = Object.fromEntries(
    Object.entries(after).filter(([key, value]) => value !== before[key])
  )
  if (!Object.keys(changes).length && active !== id) return
  if (active && active !== id && submitted === fingerprint()) {
    editors.get(active)?.reset()
  }
  active = id
  pending = changes
  let issue = ""
  for (const node of groups.get(id)!) {
    const { key, min, max } = info.get(node)!
    const value = after[key]
    const wrong =
      value.length < Math.max(1, min ?? 1) ||
      (max !== undefined && value.length > max)
    if (wrong) {
      issue = `Check ${key} (${value.length} characters)`
      node.setAttribute("aria-invalid", "true")
    } else node.removeAttribute("aria-invalid")
  }
  invalid = !!issue
  display(
    issue ||
      (fingerprint() === submitted && "Draft saved on GitHub") ||
      (Object.keys(changes).length
        ? "Unsaved changes"
        : "Click a field to edit")
  )
}
for (const [id, nodes] of groups) {
  const images: Record<string, string[]> = {}
  for (const node of nodes) {
    const { key, choices } = info.get(node)!
    if (choices) images[key] = choices
    node.addEventListener("focus", () => {
      if (id !== active && submitted === fingerprint())
        editors.get(active)?.reset()
      if (!Object.keys(pending).length) {
        active = id
        display(`Editing ${key}`)
      }
    })
  }
  editors.set(
    id,
    edit(nodes, { images, onChange: (draft) => changed(id, draft) })
  )
}
// Astro refreshes the tab when the local collection changes. Carry only
// the confirmation over that refresh, never the text or a save token.
const noticeKey = "fulldev:local-save:" + location.pathname
function recentSave() {
  try {
    const saved = Number(sessionStorage.getItem(noticeKey))
    sessionStorage.removeItem(noticeKey)
    return Date.now() - saved < 15000
  } catch {
    return false
  }
}
display(
  !github && recentSave()
    ? "Saved locally"
    : groups.size
      ? "Click a field to edit"
      : "No editable fields on this page"
)

async function save() {
  if (invalid || busy || !Object.keys(pending).length) return
  busy = true
  display("Saving…")
  try {
    const response = await fetch(
      "/__fulldev-cms/" + (revisions.get(active) ?? active),
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(pending),
        mode: "same-origin",
        redirect: "error",
      }
    )
    if (github && response.status === 201) {
      comparisons.set(active, (await comparison(response)).compare)
      submitted = fingerprint()
      busy = false
      display("Draft saved on GitHub")
      return
    }
    if (!github && response.status === 200) {
      const result = await response.json()
      if (typeof result?.id !== "string" || !/^[a-f0-9-]{36}$/.test(result.id))
        throw new Error("Missing revision")
      revisions.set(active, result.id)
      busy = false
      editors.get(active)?.accept()
      try {
        sessionStorage.setItem(noticeKey, String(Date.now()))
      } catch {
        // Storage is optional. The server already confirmed the write.
      }
      display("Saved locally")
      return
    }
    busy = false
    display(
      response.status === 403
        ? "Check local access and GitHub credentials."
        : response.status === 502
          ? "Check GitHub before retrying."
          : response.status === 409
            ? github
              ? "Check that your local file matches the GitHub base branch."
              : "Entry changed. Copy your edits before reloading."
            : response.status === 422
              ? "Check the collection schema and try again."
              : "Save failed. Check your local server."
    )
  } catch {
    busy = false
    display(
      github
        ? "Check GitHub before retrying."
        : "Could not reach the local server."
    )
  }
}
