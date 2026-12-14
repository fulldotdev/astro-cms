import { defineConfig, fontProviders } from "astro/config"
import fulldev from "@fulldotdev/astro"
import netlify from "@netlify/vite-plugin"
import tailwindcss from "@tailwindcss/vite"
import favicons from "astro-favicons"

import checkBuild from "./src/integrations/check-build"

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
  // display: optional keeps text from moving when a font arrives late: the
  // browser then keeps the fallback for that page. Astro sizes the fallback
  // to the font only from Arial, which Linux and Android lack, so with swap
  // the text would move there.
  fonts: [
    {
      provider: fontProviders.fontsource(),
      name: "Geist",
      cssVariable: "--font-sans",
      weights: ["300 700"],
      display: "optional",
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
