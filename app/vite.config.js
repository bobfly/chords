import vue from '@vitejs/plugin-vue'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig(({ command, isPreview }) => ({
  plugins: [vue()],
  // GitHub Pages serves this project at https://bobfly.github.io/chords/, so
  // production builds (and `vite preview` of them) need that path prefix.
  // The dev server stays at '/'.
  base: command === 'build' || isPreview ? '/chords/' : '/',
}))
