// The editing page's floating bar, always dark as on full.dev. A shadow root
// keeps the site's styles out and the bar's in; no text goes in as HTML.
const css = `
:host { all: initial !important; display: block !important; }
@media print { :host { display: none !important; } }
.bar { position: fixed; z-index: 2147483647; inset: auto 12px max(12px, env(safe-area-inset-bottom)); box-sizing: border-box; width: fit-content; max-width: 640px; margin: 0 auto; display: flex; flex-wrap: wrap; align-items: center; justify-content: flex-end; gap: 4px; padding: 4px; border: 1px solid rgb(255 255 255 / 0.14); border-radius: 21px; background: #0c0b09; color: #f2f1ee; color-scheme: dark; box-shadow: 0 24px 48px -12px rgb(40 32 20 / 0.18); font: 13px/18px system-ui, sans-serif; -webkit-font-smoothing: antialiased; }
.bar:focus { outline: none; }
.text { flex: 1 1 auto; display: flex; flex-wrap: wrap; column-gap: 8px; min-width: 0; margin: 0; padding: 7px 8px 7px 12px; overflow-wrap: anywhere; }
.entry { font-weight: 500; }
.entry:empty { display: none; }
.message { color: #aaa59c; }
.message[data-invalid] { color: #ff6467; }
button, a { all: unset; box-sizing: border-box; display: inline-flex; align-items: center; gap: 4px; height: 32px; padding: 0 12px; border: 1px solid transparent; border-radius: 16px; font-weight: 500; white-space: nowrap; cursor: pointer; transition: background-color 0.12s ease-out; }
a:hover { background: rgb(255 255 255 / 0.08); }
.reset { border-color: rgb(255 255 255 / 0.2); background: rgb(255 255 255 / 0.06); }
.reset:hover:enabled { background: rgb(255 255 255 / 0.12); }
.save { background: #1442e9; color: #fff; }
.save:hover:enabled { background: #0d32c3; }
button:disabled { opacity: 0.5; cursor: default; }
:focus-visible { outline: 2px solid #5c7cfa; outline-offset: 2px; }
[hidden] { display: none; }
svg { width: 14px; height: 14px; fill: none; stroke: currentColor; stroke-width: 2; stroke-linecap: round; stroke-linejoin: round; }
.sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
`

function make<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  props: Partial<HTMLElementTagNameMap[K]>,
  ...children: (Node | string)[]
) {
  const node = Object.assign(document.createElement(tag), props)
  node.append(...children)
  return node
}

type Options = { reset: () => void } & (
  | { github: boolean; save: () => void }
  | { exit: () => void }
)

export function toolbar(options: Options) {
  const demo = "exit" in options
  const github = !demo && options.github
  const ns = "http://www.w3.org/2000/svg"
  const arrow = document.createElementNS(ns, "svg")
  arrow.setAttribute("viewBox", "0 0 24 24")
  arrow.setAttribute("aria-hidden", "true")
  arrow.append(document.createElementNS(ns, "path"))
  arrow.firstElementChild!.setAttribute("d", "M7 17 17 7M7 7h10v10")
  const entry = make("span", { className: "entry" })
  const message = make("span", { className: "message" })
  const link = make(
    "a",
    { target: "_blank", rel: "noopener noreferrer", hidden: true },
    "Last draft",
    make("span", { className: "sr" }, " on GitHub (opens in a new tab)"),
    arrow
  )
  const reset = make("button", { type: "button", className: "reset" }, "Reset")
  const primary = make(
    "button",
    { type: "button", className: "save" },
    demo ? "Exit" : github ? "Save draft" : "Save changes"
  )
  reset.disabled = true
  primary.disabled = !demo
  reset.addEventListener("click", () => options.reset())
  primary.addEventListener("click", demo ? options.exit : options.save)
  const text = make("p", { className: "text" }, entry, message)
  const bar = make("div", { className: "bar", tabIndex: -1 }, text)
  bar.append(link, reset, primary)
  bar.setAttribute("role", "region")
  bar.setAttribute("aria-label", "Editor")
  message.setAttribute("role", "status")
  primary.setAttribute(
    "aria-keyshortcuts",
    demo ? "Escape" : "Control+S Meta+S"
  )
  // Room below the page, so the bar never covers its last lines.
  const room = make("div", {})
  const resize = new ResizeObserver(() => {
    room.style.height = `${bar.offsetHeight + 24}px`
  })
  resize.observe(bar)
  // Ctrl or Cmd S saves, instead of the browser's Save Page.
  function keys(event: KeyboardEvent) {
    if (
      demo &&
      event.key === "Escape" &&
      !event.isComposing &&
      !event.defaultPrevented &&
      !document.querySelector(
        'dialog[open], [role="dialog"]:not([hidden],[data-closed]), [role="menu"]:not([hidden],[data-closed])'
      )
    ) {
      options.exit()
      return
    }
    if (!(event.ctrlKey || event.metaKey) || event.altKey || event.shiftKey)
      return
    if (event.key.toLowerCase() !== "s") return
    event.preventDefault()
    if (!demo && !primary.disabled) options.save()
  }
  document.addEventListener("keydown", keys)
  const host = document.createElement("fulldev-cms-toolbar")
  const root = host.attachShadow({ mode: "open" })
  root.append(make("style", { textContent: css }), bar, room)
  document.body.append(host)
  return {
    update(state: {
      entry: string
      message: string
      resettable: boolean
      dirty: boolean
      busy: boolean
      invalid: boolean
      compare?: string
    }) {
      const focused = root.activeElement
      entry.textContent = state.entry
      // Only a new message is read out.
      if (message.textContent !== state.message)
        message.textContent = state.message
      message.toggleAttribute("data-invalid", state.invalid)
      primary.disabled = !demo && (!state.dirty || state.busy || state.invalid)
      reset.disabled = state.busy || !state.resettable
      const compare = state.compare ?? ""
      link.hidden = !github || !compare.startsWith("https://")
      if (link.hidden) link.removeAttribute("href")
      else link.href = compare
      // A control that goes away leaves focus in the bar, not on the page.
      const gone =
        focused === link
          ? link.hidden
          : focused instanceof HTMLButtonElement && focused.disabled
      if (gone) bar.focus()
    },
    destroy() {
      document.removeEventListener("keydown", keys)
      resize.disconnect()
      host.remove()
    },
  }
}
