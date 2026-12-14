import { defineConfig } from "vite-plus"

// Settings for `vp check`: Oxfmt formats and Oxlint lints all code, also the
// frontmatter and scripts of .astro files. ESLint lints their markup, see
// eslint.config.js. Astro builds the site from astro.config.ts and does not
// read this file.

// Node runs the scripts without Astro's @/ alias resolver, so only src uses it.
// A site installs whole components, so tools such as knip can only tell which
// ones it uses when components import each other through index.ts.
const importPatterns = [
  {
    regex: "^@/components/ui/[^/]+/",
    message:
      "Import another component through its index, and a file of the same component with ./",
  },
  {
    regex: "(^|/)\\.\\./",
    message:
      "Import through @/ instead of ../, and another component through its index",
  },
]

export default defineConfig({
  fmt: {
    printWidth: 80,
    semi: false,
    trailingComma: "es5",
    sortPackageJson: false,
    // Requires @astrojs/compiler-rs. Without it, Oxfmt skips .astro files.
    astro: true,
    sortImports: {
      newlinesBetween: false,
      customGroups: [
        {
          groupName: "astro",
          elementNamePattern: ["astro", "astro:*", "astro:*/**", "astro/**"],
        },
        { groupName: "schemas", elementNamePattern: ["@/schemas/**"] },
        { groupName: "lib", elementNamePattern: ["@/lib/**"] },
        { groupName: "layouts", elementNamePattern: ["@/layouts/**"] },
        {
          groupName: "blocks",
          elementNamePattern: ["@/components/blocks/**"],
        },
        { groupName: "ui", elementNamePattern: ["@/components/ui/**"] },
        { groupName: "components", elementNamePattern: ["@/components/**"] },
        { groupName: "styles", elementNamePattern: ["@/styles/**"] },
      ],
      groups: [
        "builtin",
        "astro",
        ["external", "unknown"],
        { newlinesBetween: true },
        "schemas",
        "lib",
        "layouts",
        "blocks",
        "ui",
        "components",
        "styles",
        "internal",
        { newlinesBetween: true },
        ["parent", "sibling", "index"],
      ],
    },
    sortTailwindcss: {
      stylesheet: "src/styles/global.css",
      functions: ["cn", "cva"],
      attributes: ["class:list"],
    },
    ignorePatterns: [
      // Content written by editors and the CMS
      "src/content/",
    ],
  },
  lint: {
    // The type-aware rules skip .astro files, so promises in .astro
    // frontmatter go unchecked. astro check type-checks everything and tsc
    // checks tsconfig.json: plain TypeScript cannot read .astro imports, so
    // typeCheck stays off.
    options: {
      typeAware: true,
      typeCheck: false,
      denyWarnings: true,
      reportUnusedDisableDirectives: "error",
      // eslint-disable comments are for the ESLint rules on .astro markup.
      respectEslintDisableDirectives: false,
    },
    plugins: ["typescript", "unicorn", "oxc"],
    env: { browser: true, node: true },
    categories: { correctness: "error" },
    rules: {
      "typescript/no-floating-promises": [
        "error",
        {
          // node:test runs top-level tests itself.
          allowForKnownSafeCalls: [
            { from: "package", package: "node:test", name: ["test"] },
          ],
        },
      ],
      "typescript/no-misused-promises": "error",
      // Fix the type instead of switching TypeScript off.
      "typescript/no-explicit-any": "error",
      "typescript/ban-ts-comment": [
        "error",
        { "ts-expect-error": true, "ts-ignore": true, "ts-nocheck": true },
      ],
      // z.any() is any for a schema.
      "no-restricted-properties": [
        "error",
        {
          object: "z",
          property: "any",
          message: "Use a real schema or z.unknown().",
        },
      ],
    },
    overrides: [
      {
        // TypeScript checks undefined names in .ts; ESLint did so for .js.
        files: ["**/*.{js,mjs}"],
        rules: { "no-undef": "error" },
      },
      {
        files: ["src/**"],
        rules: {
          "no-restricted-imports": ["error", { patterns: importPatterns }],
        },
      },
      {
        files: ["src/components/**"],
        rules: {
          "no-restricted-imports": [
            "error",
            {
              patterns: [
                ...importPatterns,
                {
                  regex:
                    "^(astro:content|@/content\\.config|@/lib/content|@/schemas/)",
                  message:
                    "Layouts load content and translations. Components receive plain props.",
                },
              ],
            },
          ],
        },
      },
    ],
  },
})
