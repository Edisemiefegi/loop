import { defineConfig, minimal2023Preset as preset } from "@vite-pwa/assets-generator/config"

// Builds the app icons (favicon, Android, maskable and iPhone home-screen) from the logo.
export default defineConfig({
  headLinkOptions: { preset: "2023" },
  preset: {
    ...preset,
    maskable: { ...preset.maskable, padding: 0.18, resizeOptions: { background: "#111113" } },
    apple: { ...preset.apple, padding: 0.18, resizeOptions: { background: "#111113" } },
  },
  images: ["public/logo.svg"],
})
