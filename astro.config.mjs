import mdx from "@astrojs/mdx";
import react from "@astrojs/react";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig, fontProviders } from "astro/config";

const fontFile = (name) => `@fontsource-variable/atkinson-hyperlegible-${name}.woff2`;

/** Adds pages that only browser tests need, and only when they build the fixture course. */
const testPages = {
  name: "test-pages",
  hooks: {
    "astro:config:setup": ({ injectRoute }) => {
      if (process.env.CONTENT_ROOT !== "tests/fixtures/content") return;
      injectRoute({ pattern: "/test/python", entrypoint: "./tests/fixtures/pages/python.astro" });
    },
  },
};

export default defineConfig({
  output: "static",
  // Public address of the site. Needed before publishing, for links between languages.
  site: process.env.SITE_URL,
  // Folder of the site within its address, such as "/data-science-course" on GitHub Pages. Empty at the top level.
  base: process.env.BASE_PATH || "/",
  trailingSlash: "always",
  // Browser tests build a fixture course and keep its cache apart from the real one.
  cacheDir: process.env.CONTENT_ROOT ? "node_modules/.astro-fixtures" : "node_modules/.astro",
  i18n: {
    defaultLocale: "en",
    locales: ["en", "es"],
    routing: { prefixDefaultLocale: false },
  },
  integrations: [react(), mdx(), testPages],
  markdown: {
    shikiConfig: { theme: "github-light-high-contrast" },
  },
  fonts: [
    {
      provider: fontProviders.local(),
      name: "Atkinson Hyperlegible Next",
      cssVariable: "--font-atkinson",
      fallbacks: ["sans-serif"],
      options: {
        variants: [
          { weight: "200 800", style: "normal", src: [fontFile("next/files/atkinson-hyperlegible-next-latin-wght-normal")] },
          { weight: "200 800", style: "italic", src: [fontFile("next/files/atkinson-hyperlegible-next-latin-wght-italic")] },
        ],
      },
    },
    {
      provider: fontProviders.local(),
      name: "Atkinson Hyperlegible Mono",
      cssVariable: "--font-atkinson-mono",
      fallbacks: ["monospace"],
      options: {
        variants: [
          { weight: "200 800", style: "normal", src: [fontFile("mono/files/atkinson-hyperlegible-mono-latin-wght-normal")] },
        ],
      },
    },
  ],
  vite: {
    plugins: [tailwindcss()],
    worker: { format: "es" },
  },
});
