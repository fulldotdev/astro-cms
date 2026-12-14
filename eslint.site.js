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
]
