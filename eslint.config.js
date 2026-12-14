import { plugin as shadcn } from "@shadcn/lint"
import tsParser from "@typescript-eslint/parser"
import astro from "eslint-plugin-astro"
import { defineConfig, globalIgnores } from "eslint/config"

import site from "./eslint.site.js"

// ESLint lints the markup of .astro files, which Oxlint cannot read: the
// Astro and accessibility rules of eslint-plugin-astro and the design rules
// of DESIGN.md. Vite+ lints all code, see vite.config.ts. fulldotdev/ui
// uses the same configs, so installed Fulldev UI copies pass them unchanged.
// The template owns this file; the site's own exceptions are in
// eslint.site.js, appended last.

const designIgnores = ["src/components/ui/**", "src/components/blocks/**"]
// Fulldev UI components and blocks get layout and spacing classes only, plus
// the extra classes eslint.site.js allows in a file. The message replaces the
// rule's advice to add a variant in the installed copy.
function noRestyle(extra = []) {
  return [
    "error",
    {
      allow: ["layout", "spacing", ...extra],
      message:
        '"{{className}}" is not allowed on <{{component}}>: Fulldev UI components get layout and spacing classes only. Use a variant or size, or fix the item in fulldotdev/ui.',
    },
  ]
}

// The types inside a JSDoc comment's braces, nested braces included.
function jsdocTypes(text) {
  let depth = 0
  let types = ""
  for (const char of text) {
    if (char === "}") depth--
    if (depth > 0) types += char
    if (char === "{") depth++
  }
  return types
}

// The lines of JSDoc tags whose type TypeScript reads without braces too, such
// as @type readonly any[]. These tags take no description, so the whole line
// is type. TypeScript ignores a @param or @returns type without braces.
function unbracedTypes(text) {
  const tags =
    /@(?:type|this|satisfies|typedef|enum|extends|augments|implements)\b[^\n]*/g
  return (text.match(tags) ?? []).join(" ")
}

// A type without its string literals, so Record<"any", number> is no any.
function withoutStrings(types) {
  return types.replace(/(["'`])(?:\\.|(?!\1).)*\1/g, "")
}

// The rules that keep any out, which no disable comment may switch off.
const anyRules =
  /\b(no-explicit-any|ban-ts-comment|no-restricted-properties|no-restricted-syntax|no-any-comments)\b/

// Why a comment switches TypeScript off, if it does: a @ts- directive, any in
// a JSDoc type with or without braces, or a disable comment for the any rules
// or for all rules.
// Oxlint checks none of these in .js files, .astro markup and scripts, or its
// own disable comments.
function anyComment(text) {
  if (/@ts-(ignore|expect-error|nocheck)\b/.test(text))
    return "Fix the type instead of switching TypeScript off."
  if (
    text.startsWith("*") &&
    /\bany\b/.test(withoutStrings(jsdocTypes(text) + unbracedTypes(text)))
  )
    return "Use a real type instead of any."
  const disable =
    /^\s*(?:oxlint|eslint)-disable(?:-next-line|-line)?(.*)$/s.exec(text)
  if (!disable) return undefined
  const rules = disable[1].split("--")[0]
  if (!rules.trim() || anyRules.test(rules))
    return "Fix the type instead of switching the any rules off."
  return undefined
}

const noAnyComments = {
  meta: { type: "problem", schema: [] },
  create(context) {
    return {
      Program() {
        for (const comment of context.sourceCode.getAllComments()) {
          const message = anyComment(comment.value)
          if (message) context.report({ loc: comment.loc, message })
        }
      },
    }
  },
}

// Astro.props is any unless the component declares or imports its Props. Any
// use of Astro besides reading another property by name, such as Astro.url,
// can read props: Astro["props"], const { props } = Astro, or f(Astro).
const typedAstroProps = {
  meta: { type: "problem", schema: [] },
  create(context) {
    let hasProps = false
    const declaresProps = () => {
      hasProps = true
    }
    return {
      ":matches(Program, ExportNamedDeclaration) > :matches(TSInterfaceDeclaration, TSTypeAliasDeclaration)[id.name='Props']":
        declaresProps,
      ":matches(ImportSpecifier, ImportDefaultSpecifier)[local.name='Props']":
        declaresProps,
      "Program:exit"() {
        if (hasProps) return
        const { globalScope } = context.sourceCode.scopeManager
        const references =
          globalScope.set.get("Astro")?.references ??
          globalScope.through.filter((r) => r.identifier.name === "Astro")
        for (const identifier of new Set(references.map((r) => r.identifier))) {
          const { parent } = identifier
          const property =
            (parent.type === "MemberExpression" && !parent.computed) ||
            parent.type === "JSXMemberExpression"
              ? parent.property
              : parent.type === "TSQualifiedName"
                ? parent.right
                : undefined
          if (property && property.name !== "props") continue
          context.report({
            node: identifier,
            message: "Declare Props: Astro.props is any without it.",
          })
        }
      },
    }
  },
}

// Oxlint cannot read .astro markup, so ESLint keeps any and z.any() out of
// it.
const noAny = {
  selector: "TSAnyKeyword",
  message: "Use a real type instead of any.",
}

export default defineConfig([
  globalIgnores(["dist", ".astro", ".netlify", ".dev"]),
  { linterOptions: { reportUnusedDisableDirectives: "error" } },
  ...astro.configs.recommended,
  ...astro.configs["jsx-a11y-recommended"],
  {
    // Oxlint cannot read .astro markup, so ESLint keeps any out of it, and
    // TypeScript-off comments out of it and of .js files.
    files: ["**/*.astro"],
    rules: {
      "no-restricted-syntax": ["error", noAny],
      "no-restricted-properties": [
        "error",
        {
          object: "z",
          property: "any",
          message: "Use a real schema or z.unknown().",
        },
      ],
    },
  },
  {
    // ESLint reads TypeScript files only for no-any-comments.
    files: ["**/*.{ts,tsx,mts,cts}"],
    ignores: ["**/*.astro/*"],
    languageOptions: { parser: tsParser },
  },
  {
    // **/*.astro/* are the <script> tags of .astro files.
    files: ["**/*.{astro,js,mjs,cjs,ts,tsx,mts,cts}", "**/*.astro/*.{js,ts}"],
    plugins: {
      local: {
        rules: {
          "no-any-comments": noAnyComments,
          "typed-astro-props": typedAstroProps,
        },
      },
    },
    rules: { "local/no-any-comments": "error" },
  },
  {
    files: ["**/*.astro"],
    rules: { "local/typed-astro-props": "error" },
  },
  {
    // Design rules from @shadcn/lint for site code: theme colours and scale
    // values only, styles as classes, and Fulldev UI components get only
    // layout and spacing classes. The Fulldev UI copies stay unchanged.
    files: ["src/**/*.astro"],
    ignores: designIgnores,
    plugins: { shadcn },
    settings: {
      shadcn: {
        // Blocks are Fulldev UI items too, imported by path.
        componentImports: ["^@/components/blocks/"],
        note: "See DESIGN.md for the tokens and the approved exceptions.",
      },
    },
    rules: {
      "shadcn/no-raw-colors": "error",
      "shadcn/require-static-classes": "error",
      "shadcn/no-inline-styles": "error",
      "shadcn/no-restyle": noRestyle(),
      "shadcn/no-arbitrary-values": "error",
      // shadcn/no-inline-styles reads style objects and <style> elements,
      // but not a plain string style attribute.
      // A later no-restricted-syntax replaces the earlier one, so it repeats
      // noAny.
      "no-restricted-syntax": [
        "error",
        noAny,
        {
          selector: 'JSXAttribute[name.name="style"][value.type="Literal"]',
          message:
            "Style through classes; a style attribute only passes CSS custom properties, as an object. See DESIGN.md.",
        },
      ],
    },
  },
  ...site({ noRestyle }),
])
