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
  const linkHeader =
    '</llms.txt>; rel="describedby"; type="text/markdown", </sitemap.xml>; rel="sitemap"; type="application/xml"'

  return {
    name: 'prerender-trailing-slash-redirect',
    configurePreviewServer(server) {
      const distDir = path.resolve(__dirname, 'dist')
      server.middlewares.use((req, res, next) => {
        const method = (req.method || 'GET').toUpperCase()
        if (method !== 'GET' && method !== 'HEAD') {
          next()
          return
        }

        const rawUrl = req.url || '/'
        const qIndex = rawUrl.indexOf('?')
        const pathname = qIndex === -1 ? rawUrl : rawUrl.slice(0, qIndex)
        const query = qIndex === -1 ? '' : rawUrl.slice(qIndex)

        const normalized = pathname.replace(/\/+/g, '/')
        const ext = path.extname(normalized).toLowerCase()

        // Never fall back to index.html for missing /.well-known/* or static non-HTML files
        if (
          normalized.startsWith('/.well-known/') ||
          (ext && ext !== '.html')
        ) {
          const fileCandidate = path.join(distDir, normalized.replace(/^\/+/, ''))
          if (!fileCandidate.startsWith(distDir + path.sep) || !fs.existsSync(fileCandidate)) {
            res.statusCode = 404
            res.setHeader('Content-Type', 'text/plain; charset=utf-8')
            res.end('Not Found')
            return
          }
          next()
          return
        }

        if (normalized !== '/' && !normalized.endsWith('/') && !ext) {
          const candidate = path.join(distDir, normalized.replace(/^\/+/, ''), 'index.html')
          if (candidate.startsWith(distDir + path.sep) && fs.existsSync(candidate)) {
            res.statusCode = 301
            res.setHeader('Location', `${normalized}/${query}`)
            res.setHeader('Link', linkHeader)
            res.setHeader('Vary', 'Accept')
            res.end()
            return
          }
        }

        const cleanRoute = normalized.replace(/^\/+|\/+$/g, '')
        const mdCandidate = cleanRoute
          ? path.join(distDir, cleanRoute, 'index.md')
          : path.join(distDir, 'index.md')
        const htmlCandidate = cleanRoute
          ? path.join(distDir, cleanRoute, 'index.html')
          : path.join(distDir, 'index.html')

        const accept = String(req.headers.accept || '').toLowerCase()
        const wantsMarkdown = accept.includes('text/markdown')

        if (
          wantsMarkdown &&
          mdCandidate.startsWith(distDir + path.sep) &&
          fs.existsSync(mdCandidate)
        ) {
          const mdBody = fs.readFileSync(mdCandidate, 'utf8')
          res.statusCode = 200
          res.setHeader('Content-Type', 'text/markdown; charset=utf-8')
          res.setHeader('Vary', 'Accept')
          res.setHeader('Link', linkHeader)
          if (method === 'HEAD') {
            res.end()
          } else {
            res.end(mdBody)
          }
          return
        }

        if (
          htmlCandidate.startsWith(distDir + path.sep) &&
          fs.existsSync(htmlCandidate)
        ) {
          res.setHeader('Link', linkHeader)
          res.setHeader('Vary', 'Accept')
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
