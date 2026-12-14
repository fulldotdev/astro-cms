import { defineConfig, fontProviders } from "astro/config"
import fulldev from "@fulldotdev/astro"
import netlify from "@netlify/vite-plugin"
import tailwindcss from "@tailwindcss/vite"
import favicons from "astro-favicons"

import checkBuild from "./src/integrations/check-build"
import { inheritCodeColors } from "./src/lib/code"

export default defineConfig({
  // The production URL. Canonical links, the sitemap, robots.txt and the
  // analytics domain check all derive from it.
  site: "https://cms.full.dev",
  trailingSlash: "always",
  build: { format: "directory" },
  devToolbar: { enabled: false },
  // Each locale has its own pages folder and globals file. The default
  // locale lives at the root; others under /<locale>/, with freely translated
  // folder names. Pages with the same translationKey are translations.
  i18n: {
    defaultLocale: "en",
    locales: ["en"],
    routing: { prefixDefaultLocale: false },
  },
  image: {
    responsiveStyles: true,
    // Widths for images with a layout. Source photos are at most 3840 pixels,
    // so the list ends there; the browser picks one through srcset and sizes.
    breakpoints: [640, 828, 1080, 1280, 1920, 2560, 3840],
  },
  // Code in the docs follows the light and dark theme, as on ui.full.dev.
  markdown: {
    shikiConfig: {
      themes: {
        light: "github-light-high-contrast",
        dark: "github-dark-default",
      },
      transformers: [inheritCodeColors],
    },
  },
  // display: optional keeps text from moving when a font arrives late: the
  // browser then keeps the fallback for that page. Astro sizes the fallback
  // to the font only from Arial, which Linux and Android lack, so with swap
  // the text would move there.
  fonts: [
    // Geist 1.7.2 with the stylistic sets of the full.dev websites and
    // ui.full.dev: ss02 single-storey a, ss03 straight l, ss06 alternate G,
    // ss08 round dots and punctuation.
    {
      provider: fontProviders.local(),
      name: "Geist",
      cssVariable: "--font-sans",
      featureSettings: '"ss02" 1, "ss03" 1, "ss06" 1, "ss08" 1',
      display: "optional",
      options: {
        variants: [
          {
            src: ["./src/assets/fonts/geist-variable.woff2"],
            weight: "100 900",
            style: "normal",
          },
          {
            src: ["./src/assets/fonts/geist-italic-variable.woff2"],
            weight: "100 900",
            style: "italic",
          },
        ],
      },
    },
    {
      provider: fontProviders.fontsource(),
      name: "Geist Mono",
      cssVariable: "--font-mono",
      fallbacks: ["monospace"],
      display: "optional",
    },
  ],
  integrations: [
    // Deploy previews and branch deploys are editable in place in Fulldev.
    fulldev(),
    // Generates the favicons, app icons and web manifest from
    // public/favicon.svg and adds their tags to every page.
    favicons({
      name: "Fulldev CMS",
      short_name: "Fulldev CMS",
      // A website, not an app: open in the browser and keep only the
      // icons current browsers use.
      manifest: { display: "browser", display_override: [], start_url: "/" },
      // Keep the head in the order base.astro writes it.
      withCapo: false,
      icons: {
        favicons: true,
        android: ["android-chrome-192x192.png", "android-chrome-512x512.png"],
        appleIcon: ["apple-touch-icon.png"],
        appleStartup: false,
        windows: false,
        yandex: false,
      },
    }),
    // Checks the output of the integrations above, so it stays last.
    checkBuild(),
  ],
  vite: {
    plugins: [
      tailwindcss(),
      // Emulate Netlify's redirects and headers during development.
      // This static site has no Edge Functions.
      netlify({
        edgeFunctions: { enabled: false },
        staticFiles: { enabled: false },
      }),
    ],
  },
})
