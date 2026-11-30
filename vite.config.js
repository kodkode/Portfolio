import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { writePages } from './scripts/pages.mjs'

/** After the bundle is written, emit support.html, privacy.html and 404.html. */
function pages() {
  let outDir = 'dist'
  return {
    name: 'kodkode-pages',
    apply: 'build',
    configResolved(config) {
      outDir = config.build.outDir
    },
    closeBundle() {
      writePages(outDir)
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss(), pages()],
  server: {
    port: Number(process.env.PORT) || 5173,
    strictPort: false,
  },
})
