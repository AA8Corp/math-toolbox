import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { VitePWA } from 'vite-plugin-pwa'

// `base` comes from VITE_BASE so GitHub Pages (served at /math-toolbox/)
// and local dev (served at /) share one config. CI sets VITE_BASE.
const base = process.env.VITE_BASE ?? '/'

// https://vite.dev/config/
export default defineConfig({
  base,
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.svg'],
      manifest: {
        name: 'Math Toolbox',
        short_name: 'Math Toolbox',
        description: 'Offline math tools for 6th grade, from AA8 Corporation.',
        theme_color: '#7c3aed',
        background_color: '#ffffff',
        display: 'standalone',
        // start_url and scope are omitted on purpose. vite-plugin-pwa
        // fills them from `base`, so /math-toolbox/ on Pages and / in
        // local dev both get a matching service worker scope.
        icons: [
          {
            src: 'favicon.svg',
            sizes: 'any',
            type: 'image/svg+xml',
            purpose: 'any',
          },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,ico,webp,woff2}'],
      },
      devOptions: {
        // Don't register the service worker in dev. It fights HMR.
        // PWA behavior is checked against `npm run preview` and the Pages build.
        enabled: false,
      },
    }),
  ],
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
    // Exclude Playwright's directory so vitest doesn't try to run e2e
    // tests as unit tests.
    exclude: ['**/node_modules/**', '**/dist/**', '**/e2e/**'],
    css: true,
  },
})
