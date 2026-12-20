import { defineConfig } from "astro/config";
import react from "@astrojs/react";
export default defineConfig({
  site: "https://junior643153338-a11y.github.io",
  base: "/kuarivo/",
  integrations: [react()],
  i18n: {
    defaultLocale: "es",
    locales: ["es", "en", "pt"],
    routing: { prefixDefaultLocale: false },
  },
});
