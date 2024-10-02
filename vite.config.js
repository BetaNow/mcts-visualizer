import { fileURLToPath, URL } from 'node:url'

import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

// https://vitejs.dev/config/
export default defineConfig({
  // The site is served from https://betanow.github.io/mcts-visualizer/
  base: '/mcts-visualizer/',
  plugins: [
    vue(),
  ],
  css: {
    preprocessorOptions: { scss: { api: 'modern' } }
  },
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url))
    }
  }
})
