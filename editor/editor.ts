export type Values = Record<string, string>
export type Draft = { before: Values; after: Values }
type Options = {
  onChange: (draft: Draft) => void
  images?: Record<string, readonly string[]>
}

const singleLine = (text: string) =>
  text.replace(/\u00a0/g, " ").replace(/[\r\n]+/g, " ")

/** Bind a single text field. The host chooses when editing starts and ends. */
export function inlineText(field: HTMLElement, onInput: () => void) {
  const previous = field.getAttribute("contenteditable")
  const lifecycle = new AbortController()
  const settings = { signal: lifecycle.signal }
  const doc = field.ownerDocument
  try {
    field.contentEditable = "plaintext-only"
  } catch {
    // Older Firefox only supports true. Handle all pastes as text there.
    field.contentEditable = "true"
  }
  field.addEventListener(
    "paste",
    (event) => {
      const text = event.clipboardData?.getData("text/plain")
      if (
        text &&
        field.contentEditable === "plaintext-only" &&
        text === singleLine(text)
      )
        return
      event.preventDefault()
      const selection = doc.getSelection()
      if (!text || !selection?.rangeCount) return
      const range = selection.getRangeAt(0)
      if (!field.contains(range.commonAncestorContainer)) return
      range.deleteContents()
      const pasted = doc.createTextNode(singleLine(text))
      range.insertNode(pasted)
      selection.collapse(pasted, pasted.length)
      onInput()
    },
    settings
  )
  field.addEventListener(
    "beforeinput",
    (event) => {
      if (
        [
          "insertParagraph",
          "insertLineBreak",
          "deleteByDrag",
          "insertFromDrop",
        ].includes(event.inputType)
      )
        event.preventDefault()
    },
    settings
  )
  field.addEventListener("input", onInput, settings)
  return () => {
    lifecycle.abort()
    if (previous === null) field.removeAttribute("contenteditable")
    else field.setAttribute("contenteditable", previous)
  }
}

// Opt in on a dedicated preview. Only text leaves and explicitly listed
// image choices are editable. A published page need not ship this module.
export function edit(root: HTMLElement | HTMLElement[], options: Options) {
  const fields = Array.isArray(root)
    ? root
    : [...root.querySelectorAll<HTMLElement>("[data-cms]")]
  const original: Values = Object.create(null)
  const lifecycle = new AbortController()
  const settings = { signal: lifecycle.signal }
  function readText(field: HTMLElement) {
    const text = (field.textContent ?? "").trim()
    // A nonbreaking space in the source is part of the stale-write check.
    return text === original[field.dataset.cms!] ? text : singleLine(text)
  }
  const snapshot = () =>
    Object.fromEntries(
      fields.map((field) => [
        field.dataset.cms!,
        field instanceof HTMLImageElement
          ? field.getAttribute("src")!
          : readText(field),
      ])
    )
  function notify() {
    options.onChange({ before: { ...original }, after: snapshot() })
  }
  const cleanup: (() => void)[] = []
  for (const field of fields) {
    const key = field.dataset.cms!
    if (!key || Object.hasOwn(original, key) || field.children.length)
      throw new Error("Use one text leaf or image per unique field.")
    if (field instanceof HTMLImageElement) {
      const choices = options.images?.[key]
      const src = field.getAttribute("src")
      if (
        !choices ||
        choices.length < 2 ||
        new Set(choices).size !== choices.length ||
        !src ||
        !choices.includes(src) ||
        field.hasAttribute("srcset") ||
        field.closest("picture")
      )
        throw new Error(
          "Use a plain img with at least two unique image choices."
        )
      original[key] = src
    } else {
      const text = (field.textContent ?? "").trim()
      if (/[\r\n]/.test(text))
        throw new Error("Use single-line text for each editable field.")
      original[key] = text
    }
  }
  for (const field of fields) {
    const key = field.dataset.cms!
    if (field instanceof HTMLImageElement) {
      const choices = options.images![key]
      const button = document.createElement("button")
      button.type = "button"
      button.textContent = "Change image"
      button.setAttribute("aria-label", `Change image (${field.alt || key})`)
      button.dataset.cmsChange = key
      button.addEventListener(
        "click",
        () => {
          const current = choices.indexOf(field.getAttribute("src")!)
          field.setAttribute("src", choices[(current + 1) % choices.length])
          notify()
        },
        settings
      )
      field.after(button)
      cleanup.push(() => button.remove())
    } else {
      const addHint = !field.matches(
        "[aria-description], [aria-label], [aria-labelledby], [aria-describedby]"
      )
      if (addHint) field.setAttribute("aria-description", `Editable ${key}`)
      const stop = inlineText(field, notify)
      cleanup.push(() => {
        stop()
        if (addHint) field.removeAttribute("aria-description")
      })
    }
  }
  function reset() {
    for (const field of fields) {
      const value = original[field.dataset.cms!]
      if (field instanceof HTMLImageElement) field.setAttribute("src", value)
      else field.textContent = value
    }
    notify()
  }
  notify()
  return {
    reset,
    accept() {
      Object.assign(original, snapshot())
      notify()
    },
    destroy() {
      lifecycle.abort()
      for (const remove of cleanup) remove()
    },
  }
}

// The host supplies the authenticated session. No GitHub secret enters the browser.
export async function save(draft: Draft, endpoint = "/api/draft") {
  const url = new URL(endpoint, location.origin)
  if (url.origin !== location.origin)
    throw new Error("Use a same-origin draft route.")
  const result = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(draft),
    redirect: "error",
    mode: "same-origin",
  })
  if (!result.ok) {
    const messages: Record<number, string> = {
      403: "Check your sign-in and permission to edit this page.",
      409: "This page has changed. Copy your edits before reloading.",
      413: "This draft is too large. Shorten it before saving.",
      422: "Check the text, image choices and allowed fields for this entry.",
      502: "GitHub could not confirm the save. Check the branches before retrying.",
    }
    throw new Error(
      messages[result.status] ??
        "Draft not saved. Check the server configuration."
    )
  }
  return comparison(result)
}

export async function comparison(result: Response) {
  const data = await result.json()
  const compare: unknown = data?.compare
  const target = typeof compare === "string" ? URL.parse(compare) : null
  if (
    !target ||
    target.origin !== "https://github.com" ||
    target.username ||
    target.password ||
    !/^\/[\w.-]+\/[\w.-]+\/compare\/[\w./-]+\.\.\.cms\/[\w-]+$/.test(
      target.pathname
    )
  )
    throw new Error(
      "Missing GitHub comparison. Check the branches before retrying."
    )
  return { compare: target.href }
}
