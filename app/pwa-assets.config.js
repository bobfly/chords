import { defineConfig, minimal2023Preset } from '@vite-pwa/assets-generator/config'

// App icons for the PWA, generated from one full-bleed source drawing.
export default defineConfig({
  headLinkOptions: { preset: '2023' },
  preset: {
    ...minimal2023Preset,
    maskable: { ...minimal2023Preset.maskable, padding: 0, resizeOptions: { background: '#0c1420' } },
    apple: { ...minimal2023Preset.apple, padding: 0, resizeOptions: { background: '#0c1420' } },
    transparent: { ...minimal2023Preset.transparent, padding: 0, favicons: [] },
  },
  images: ['public/icon-source.svg'],
})
