import vue from '@vitejs/plugin-vue'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

const THEME = '#0c1420'

// https://vite.dev/config/
export default defineConfig(({ command, isPreview }) => ({
  plugins: [
    vue(),
    // Installable app with offline support. Icons in public/ are generated
    // from public/icon-source.svg by `npx pwa-assets-generator`.
    VitePWA({
      registerType: 'autoUpdate', // a new deploy takes over on the next visit
      includeAssets: ['favicon.svg', 'apple-touch-icon-180x180.png'],
      manifest: {
        name: 'Chord Decks',
        short_name: 'Chord Decks',
        description: 'Interactive chord progression cards for guitar, ukulele and piano.',
        theme_color: THEME,
        background_color: THEME,
        display: 'standalone',
        icons: [
          { src: 'pwa-192x192.png', sizes: '192x192', type: 'image/png' },
          { src: 'pwa-512x512.png', sizes: '512x512', type: 'image/png' },
          { src: 'maskable-icon-512x512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png}'],
        globIgnores: ['icon-source.svg'],
        runtimeCaching: [
          {
            // Instrument samples (smplr soundfonts). Fetched once per instrument
            // and never change, so serve from cache after the first play.
            urlPattern: ({ url }) => url.origin === 'https://gleitz.github.io',
            handler: 'CacheFirst',
            options: {
              cacheName: 'soundfonts',
              expiration: { maxEntries: 12 },
              cacheableResponse: { statuses: [0, 200] },
            },
          },
          {
            urlPattern: ({ url }) => url.origin === 'https://fonts.googleapis.com',
            handler: 'StaleWhileRevalidate',
            options: { cacheName: 'google-fonts-css' },
          },
          {
            urlPattern: ({ url }) => url.origin === 'https://fonts.gstatic.com',
            handler: 'CacheFirst',
            options: {
              cacheName: 'google-fonts',
              expiration: { maxEntries: 30, maxAgeSeconds: 60 * 60 * 24 * 365 },
              cacheableResponse: { statuses: [0, 200] },
            },
          },
        ],
      },
    }),
  ],
  // GitHub Pages serves this project at https://bobfly.github.io/chords/, so
  // production builds (and `vite preview` of them) need that path prefix.
  // The dev server stays at '/'.
  base: command === 'build' || isPreview ? '/chords/' : '/',
}))
