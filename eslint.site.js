// This site's lint exceptions, appended last to eslint.config.js. The site
// owns this file: give each exception its file and reason, and record it in
// DESIGN.md too. Options set here replace the template's for that file, so
// repeat what the rule allows there; noRestyle() adds classes to what
// shadcn/no-restyle allows.
export default ({ noRestyle }) => [
  {
    // Form is a plain <form> without a look of its own; the contact form
    // frames it as a bordered panel. The lint cannot tell Astro components
    // apart by name, so this holds for every component in the file.
    files: ["src/components/elements/contact-form.astro"],
    rules: {
      "shadcn/no-restyle": noRestyle(["rounded-xl", "border"]),
    },
  },
  {
    // Match the ui.full.dev mobile menu's safe area and search height.
    files: [
      "src/components/elements/docs-header.astro",
      "src/components/elements/docs-nav.astro",
      "src/components/elements/docs-search.astro",
    ],
    rules: {
      "shadcn/no-arbitrary-values": [
        "error",
        {
          allow: [
            "pb-[max(2.5rem,env(safe-area-inset-bottom))]",
            "lg:text-[0.8rem]",
            "max-h-[min(24rem,50svh)]",
          ],
        },
      ],
      "shadcn/no-restyle": noRestyle([
        "text-base",
        "lg:text-[0.8rem]",
        "font-normal",
        "text-foreground/60",
        "shadow-none",
        "max-md:bg-transparent",
        "max-md:text-foreground",
        "max-md:text-base",
        "[&_[data-slot=command-item][data-selected]]:bg-accent",
        "[&_[data-slot=command-item][data-selected]]:text-accent-foreground",
      ]),
    },
  },
  {
    // Match the width and scrolling of the two rails in the UI guides.
    files: ["src/layouts/base.astro", "src/layouts/docs.astro"],
    rules: {
      "shadcn/no-arbitrary-values": [
        "error",
        {
          allow: [
            "lg:grid-cols-[16.5rem_minmax(0,1fr)]",
            "h-[calc(100svh-6rem)]",
            "[scrollbar-width:none]",
            "xl:grid-cols-[minmax(0,1fr)_18rem]",
          ],
        },
      ],
    },
  },
]
