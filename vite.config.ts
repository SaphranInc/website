import { defineConfig } from 'vite'
import fs from 'node:fs'
import path from 'node:path'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'


function figmaAssetResolver() {
  return {
    name: 'figma-asset-resolver',
    resolveId(id) {
      if (id.startsWith('figma:asset/')) {
        const filename = id.replace('figma:asset/', '')
        return path.resolve(__dirname, 'src/assets', filename)
      }
    },
  }
}

function prerenderTrailingSlashRedirect() {
  return {
    name: 'prerender-trailing-slash-redirect',
    configurePreviewServer(server) {
      const distDir = path.resolve(__dirname, 'dist')
      server.middlewares.use((req, res, next) => {
        const rawUrl = req.url || '/'
        const qIndex = rawUrl.indexOf('?')
        const pathname = qIndex === -1 ? rawUrl : rawUrl.slice(0, qIndex)
        const query = qIndex === -1 ? '' : rawUrl.slice(qIndex)

        const normalized = pathname.replace(/\/+/g, '/')
        if (normalized !== '/' && !normalized.endsWith('/') && !path.extname(normalized)) {
          const candidate = path.join(distDir, normalized.replace(/^\/+/, ''), 'index.html')
          if (candidate.startsWith(distDir + path.sep) && fs.existsSync(candidate)) {
            res.statusCode = 301
            res.setHeader('Location', `${normalized}/${query}`)
            res.end()
            return
          }
        }
        next()
      })
    },
  }
}

export default defineConfig({
  base: '/',
  plugins: [
    figmaAssetResolver(),
    prerenderTrailingSlashRedirect(),
    // The React and Tailwind plugins are both required for Make, even if
    // Tailwind is not being actively used – do not remove them
    react(),
    tailwindcss(),
  ],
  resolve: {
    alias: {
      // Alias @ to the src directory
      '@': path.resolve(__dirname, './src'),
    },
  },

  // File types to support raw imports. Never add .css, .tsx, or .ts files to this.
  assetsInclude: ['**/*.svg', '**/*.csv'],
  preview: {
    allowedHosts: true,
  },
})
