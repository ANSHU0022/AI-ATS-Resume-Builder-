import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { getSeoPages, renderLlms, renderNotFound, renderPage, renderSitemap } from './src/lib/seoPages.js'

const readGroups = () => JSON.parse(readFileSync(new URL('./src/pages/JobPortals/portals.json', import.meta.url), 'utf8'))

// After the build, write one HTML file per page with its own title, description,
// structured data and readable text, so search engines and AI assistants see them
// without running JavaScript. Also writes the guides, sitemap, llms.txt and 404 page.
function staticSeoPages() {
  let outDir
  return {
    name: 'static-seo-pages',
    configResolved(config) { outDir = path.resolve(config.root, config.build.outDir) },
    // The guides are plain pages outside the app, so the dev server shows them too.
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const url = req.url.split('?')[0].replace(/\/$/, '')
        const page = url.startsWith('/guides') && getSeoPages(readGroups()).find((item) => item.path === url)
        if (!page) return next()
        res.setHeader('Content-Type', 'text/html; charset=utf-8')
        res.end(renderPage(readFileSync(path.join(server.config.root, 'index.html'), 'utf8'), page))
      })
    },
    writeBundle() {
      const template = readFileSync(path.join(outDir, 'index.html'), 'utf8')
      const groups = readGroups()
      const pages = getSeoPages(groups)
      for (const page of pages) {
        const dir = path.join(outDir, page.path)
        mkdirSync(dir, { recursive: true })
        writeFileSync(path.join(dir, 'index.html'), renderPage(template, page))
      }
      const llms = renderLlms(groups)
      writeFileSync(path.join(outDir, '404.html'), renderNotFound(template))
      writeFileSync(path.join(outDir, 'sitemap.xml'), renderSitemap(pages))
      writeFileSync(path.join(outDir, 'llms.txt'), llms.short)
      writeFileSync(path.join(outDir, 'llms-full.txt'), llms.full)
    },
  }
}

// Portal totals for the homepage, so it need not download the whole list.
const portalGroups = JSON.parse(readFileSync(new URL('./src/pages/JobPortals/portals.json', import.meta.url), 'utf8'))
const FEATURED = ['united-states', 'united-kingdom', 'germany', 'india', 'canada', 'france', 'australia', 'netherlands', 'united-arab-emirates', 'singapore', 'ireland', 'sweden']
const PORTAL_SUMMARY = {
  total: portalGroups.reduce((sum, group) => sum + group.portals.length, 0),
  countries: portalGroups.filter((group) => group.region !== 'Global' && group.cc !== 'eu').length,
  featured: FEATURED.map((slug) => portalGroups.find((group) => group.slug === slug)).map((group) => ({
    name: group.name, slug: group.slug, cc: group.cc, count: group.portals.length,
    portals: group.portals.filter((portal) => portal.logo).slice(0, 3).map(({ name, logo }) => ({ name, logo })),
  })),
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), staticSeoPages()],
  define: { __PORTAL_SUMMARY__: JSON.stringify(PORTAL_SUMMARY) },
  server: {
    proxy: {
      '/api': 'http://localhost:3001'
    }
  }
})
