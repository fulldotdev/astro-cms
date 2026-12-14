import { edit } from "@fulldotdev/cms"
import { toolbar } from "@fulldotdev/cms/toolbar"

// Only the two frontmatter fields shared by the homepage and Doc1.
// Never attach a second editor to a real local editing session.
const controls = [
  ...document.querySelectorAll<HTMLButtonElement>("[data-try-editor]"),
]
const title = document.querySelector<HTMLElement>("#main h1")
const intro = document.querySelector<HTMLElement>(
  '#main [data-try-intro], #main header > p[data-slot="text"]'
)
if (
  title &&
  intro &&
  controls.length &&
  !document.querySelector("template[data-fulldev-edit]")
) {
  const fields = [title, intro]
  title.dataset.tryField = "title"
  intro.dataset.tryField = "description"
  const visibleControl = () =>
    controls.find(
      (button) =>
        button.getClientRects().length && !button.closest("[data-docs-menu]")
    ) ??
    document.querySelector<HTMLButtonElement>(
      "[data-docs-menu] [data-slot=drawer-trigger]"
    ) ??
    controls[0]
  let stop: (() => void) | undefined

  function start(trigger: HTMLButtonElement) {
    // Keep the recorded edit still while the visitor tries the real one.
    for (const clip of document.querySelectorAll<HTMLVideoElement>(
      "[data-clips] video"
    ))
      clip.pause()
    for (const field of fields) field.dataset.cms = field.dataset.tryField
    const bar = toolbar({
      reset: () => editor.reset(),
      exit: () => stop?.(),
    })
    const editor = edit(fields, {
      onChange({ before, after }) {
        const dirty = Object.keys(after).some(
          (key) => before[key] !== after[key]
        )
        bar.update({
          entry: "Demo",
          message: dirty ? "Nothing is saved" : "Click the title or intro",
          dirty,
          resettable: dirty,
          invalid: false,
          busy: false,
        })
      },
    })
    const labels = controls.map((button) =>
      button.querySelector<HTMLElement>("[data-try-label]")!
    )
    const original = labels.map((label) => label.textContent)
    for (const label of labels) label.textContent = "Exit editor"
    for (const button of controls) button.toggleAttribute("data-editing", true)
    stop = () => {
      editor.reset()
      editor.destroy()
      bar.destroy()
      for (const field of fields) delete field.dataset.cms
      for (const button of controls) button.removeAttribute("data-editing")
      labels.forEach((label, index) => {
        label.textContent = original[index]
      })
      stop = undefined
      const target =
        trigger.getClientRects().length && !trigger.closest("[data-docs-menu]")
          ? trigger
          : visibleControl()
      target.focus({ preventScroll: true })
    }
    if (fields[0].getBoundingClientRect().top < 80) {
      window.scrollTo({ top: 0, behavior: "instant" })
    }
    if (trigger.matches(":focus-visible"))
      requestAnimationFrame(() => fields[0].focus({ preventScroll: true }))
  }

  for (const button of controls) {
    button.hidden = false
    button.addEventListener("click", () => (stop ? stop() : start(button)))
  }
  // Restore before the browser caches this page for back/forward navigation.
  window.addEventListener("pagehide", () => stop?.())
  function openDemo() {
    if (location.hash !== "#editor") return
    history.replaceState(history.state, "", location.pathname + location.search)
    if (!stop) start(visibleControl())
  }
  window.addEventListener("hashchange", openDemo)
  openDemo()
}
