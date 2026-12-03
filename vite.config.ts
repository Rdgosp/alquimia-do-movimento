import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// base './' keeps the build portable: Cloudflare Pages, GitHub Pages (subpath) or any static host.
export default defineConfig({
  base: './',
  plugins: [react()],
  build: {
    target: 'es2020',
    assetsInlineLimit: 2048,
    sourcemap: false,
  },
  server: { port: 5173, strictPort: true },
})
