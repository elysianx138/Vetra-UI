import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { fileURLToPath } from 'node:url'
export default defineConfig({
  root: fileURLToPath(new URL('.', import.meta.url)),
  plugins: [vue()],
  server: { port: 5182, strictPort: true, fs: { allow: [fileURLToPath(new URL('..', import.meta.url))] } },
  build: {
    outDir: '../playground-dist', emptyOutDir: true,
    rollupOptions: {input:{index:fileURLToPath(new URL('./index.html',import.meta.url)),validation:fileURLToPath(new URL('./validation.html',import.meta.url))}}
  }
})
