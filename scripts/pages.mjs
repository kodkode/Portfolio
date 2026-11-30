// Gives every route its own HTML file so each page has the right <title>,
// description, canonical URL and link-preview tags without needing JavaScript.
// The files are copies of the built index.html with the <head> adjusted; the
// React app still picks the page from the URL (see src/main.jsx).
// Runs at the end of every `vite build` through the plugin in vite.config.js.
import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const SITE = 'https://kodkode.dev'

const PAGES = [
  {
    file: 'support.html',
    path: '/support',
    title: 'App Support — KodKode.dev',
    description: 'Support for apps published by Michael. Report a problem or ask a question — every message is read by the developer.',
  },
  {
    file: 'privacy.html',
    path: '/privacy',
    title: 'Privacy Policy — KodKode.dev',
    description: 'What data the apps and website published by Michael collect, how it is used, how long it is kept and how to have it deleted.',
  },
  {
    file: '404.html',
    path: null, // not a real page: no canonical URL, keep it out of search results
    title: 'Page not found — KodKode.dev',
    description: 'This page does not exist.',
  },
]

const esc = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;')

/** Replace exactly one match, or fail the build — a silent miss would ship wrong tags. */
function swap(html, pattern, replacement, label) {
  const matches = html.match(new RegExp(pattern.source, pattern.flags.replace('g', '') + 'g')) || []
  if (matches.length !== 1) throw new Error(`pages.mjs: expected 1 match for ${label}, found ${matches.length}`)
  return html.replace(pattern, replacement)
}

const meta = (attr, key) => new RegExp(`(<meta\\s+${attr}="${key}"\\s+content=")[^"]*(")`)

export function writePages(outDir = 'dist') {
  const template = readFileSync(join(outDir, 'index.html'), 'utf8')

  for (const page of PAGES) {
    let html = template
    const title = esc(page.title)
    const description = esc(page.description)

    html = swap(html, /<title>[^<]*<\/title>/, `<title>${title}</title>`, 'title')
    html = swap(html, meta('name', 'description'), `$1${description}$2`, 'description')
    html = swap(html, meta('property', 'og:title'), `$1${title}$2`, 'og:title')
    html = swap(html, meta('property', 'og:description'), `$1${description}$2`, 'og:description')
    html = swap(html, meta('name', 'twitter:title'), `$1${title}$2`, 'twitter:title')
    html = swap(html, meta('name', 'twitter:description'), `$1${description}$2`, 'twitter:description')

    if (page.path) {
      html = swap(html, /(<link rel="canonical" href=")[^"]*(")/, `$1${SITE}${page.path}$2`, 'canonical')
      html = swap(html, meta('property', 'og:url'), `$1${SITE}${page.path}$2`, 'og:url')
    } else {
      html = swap(html, /\s*<link rel="canonical" href="[^"]*"\s*\/?>/, '', 'canonical')
      html = swap(html, /\s*<meta\s+property="og:url"\s+content="[^"]*"\s*\/?>/, '', 'og:url')
      html = swap(html, /<\/title>/, '</title>\n    <meta name="robots" content="noindex" />', 'robots')
    }

    writeFileSync(join(outDir, page.file), html)
  }
  console.log(`pages: wrote ${PAGES.map((p) => p.file).join(', ')}`)
}
