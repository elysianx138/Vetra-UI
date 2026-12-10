import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { fileURLToPath } from 'node:url'
export default defineConfig({
  root: fileURLToPath(new URL('.', import.meta.url)),
  plugins: [vue()],
  base: process.env.VETRA_BASE_PATH || '/',
  server: { port: 5182, strictPort: true, fs: { allow: [fileURLToPath(new URL('..', import.meta.url))] } },
  build: {
    outDir: '../playground-dist', emptyOutDir: true,
    rollupOptions: {input:process.env.VETRA_SITE_BUILD==='1'
      ?{index:fileURLToPath(new URL('./index.html',import.meta.url))}
      :{index:fileURLToPath(new URL('./index.html',import.meta.url)),validation:fileURLToPath(new URL('./validation.html',import.meta.url)),thirdValidation:fileURLToPath(new URL('./third-validation.html',import.meta.url))}}
  }
})
