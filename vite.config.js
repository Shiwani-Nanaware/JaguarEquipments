import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'

// Keep the private demo export limited to the original source and built-in assets.
function sourceManifest() {
  const files = [
    'README.md',
    'image-sources.txt',
    'package.json',
    'package-lock.json',
    'index.html',
    'vite.config.js',
    'verify.js',
    'postcss.config.js',
    'tailwind.config.js',
    ...readdirSync('src')
      .filter((f) => /\.(jsx?|css)$/.test(f))
      .map((f) => 'src/' + f),
  ]
  const assets = [
    'spray-demo.mp4',
    'robots.txt',
    ...['documents', 'images', 'clients'].flatMap((dir) =>
      readdirSync(join('public', dir))
        .filter((f) => /\.(webp|pdf|jpg|png)$/.test(f))
        .map((f) => dir + '/' + f),
    ),
  ]
  return JSON.stringify({ files: Object.fromEntries(files.map((f) => [f, readFileSync(f, 'utf8')])), assets })
}
const projectExport = {
  name: 'presentation-source-export',
  configureServer(server) {
    server.middlewares.use('/project-source.json', (_, res) => {
      res.setHeader('Content-Type', 'application/json')
      res.end(sourceManifest())
    })
  },
  generateBundle() {
    this.emitFile({ type: 'asset', fileName: 'project-source.json', source: sourceManifest() })
  },
}
export default defineConfig({ plugins: [react(), projectExport], server: { allowedHosts: true } })
