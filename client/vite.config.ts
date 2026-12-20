import fs from 'node:fs'
import path from 'node:path'
import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'
import { INCUBATION_CALL } from './src/data/incubationCall.ts'

const SITE = 'https://www.tissincubefoundation.com'

interface SharePage {
  path: string
  title: string
  description: string
  image: string
  imageAlt: string
}

// Pages that get their own copy of index.html with page-specific title and
// Open Graph tags. Link-preview bots (LinkedIn, WhatsApp, X) don't run
// JavaScript, so this is the only way they see the right title and image.
// The copy loads the same app, so the page behaves exactly as before.
const SHARE_PAGES: SharePage[] = [
  {
    path: INCUBATION_CALL.path,
    title: `${INCUBATION_CALL.title} | TISS Incube Foundation`,
    description: `${INCUBATION_CALL.lead} Apply by ${INCUBATION_CALL.deadline.label}.`,
    image: INCUBATION_CALL.poster.og,
    imageAlt: INCUBATION_CALL.poster.alt,
  },
]

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')

function sharePagesPlugin(pages: SharePage[]): Plugin {
  let outDir = 'dist'
  return {
    name: 'share-pages',
    apply: 'build',
    configResolved(c) {
      outDir = path.resolve(c.root, c.build.outDir)
    },
    closeBundle() {
      const base = fs.readFileSync(path.join(outDir, 'index.html'), 'utf8')
      // Drop the site-wide tags that each page replaces.
      const stripped = base
        .replace(/<meta\s+name="description"[\s\S]*?\/>\s*/i, '')
        .replace(/<meta\s+property="og:[^"]+"[\s\S]*?\/>\s*/gi, '')
        .replace(/<meta\s+name="twitter:[^"]+"[\s\S]*?\/>\s*/gi, '')
        .replace(/<title>[\s\S]*?<\/title>\s*/i, '')
      for (const p of pages) {
        const url = `${SITE}${p.path}`
        const tags = [
          `<title>${esc(p.title)}</title>`,
          `<meta name="description" content="${esc(p.description)}" />`,
          `<link rel="canonical" href="${url}" />`,
          `<meta property="og:type" content="website" />`,
          `<meta property="og:site_name" content="TISS Incube Foundation" />`,
          `<meta property="og:url" content="${url}" />`,
          `<meta property="og:title" content="${esc(p.title)}" />`,
          `<meta property="og:description" content="${esc(p.description)}" />`,
          `<meta property="og:image" content="${SITE}${p.image}" />`,
          `<meta property="og:image:width" content="1200" />`,
          `<meta property="og:image:height" content="630" />`,
          `<meta property="og:image:alt" content="${esc(p.imageAlt)}" />`,
          `<meta name="twitter:card" content="summary_large_image" />`,
          `<meta name="twitter:title" content="${esc(p.title)}" />`,
          `<meta name="twitter:description" content="${esc(p.description)}" />`,
          `<meta name="twitter:image" content="${SITE}${p.image}" />`,
        ].join('\n    ')
        const html = stripped.replace('</head>', `    ${tags}\n  </head>`)
        const dir = path.join(outDir, p.path.replace(/^\//, ''))
        fs.mkdirSync(dir, { recursive: true })
        fs.writeFileSync(path.join(dir, 'index.html'), html)
      }
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), sharePagesPlugin(SHARE_PAGES)],
})
