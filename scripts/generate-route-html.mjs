import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';

// Replace the contents of <div id="root"> (hidden h1 placeholder) with crawlable body HTML.
const injectRootBody = (html, body) =>
  html.replace(/(<div id="root">)[\s\S]*?(<\/div>\s*<\/body>)/i, (_m, a, b) => `${a}${body}${b}`);

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const distDir = path.resolve(rootDir, 'dist');
const baseHtmlPath = path.join(distDir, 'index.html');

function loadSiteOriginFromEnv() {
  if (process.env.VITE_SITE_URL) {
    return process.env.VITE_SITE_URL.trim().replace(/\/+$/, '');
  }
  for (const envFile of ['.env.local', '.env']) {
    const envPath = path.join(rootDir, envFile);
    if (!fs.existsSync(envPath)) continue;
    const lines = fs.readFileSync(envPath, 'utf8').split(/\r?\n/);
    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('#')) continue;
      const match = trimmed.match(/^VITE_SITE_URL\s*=\s*(.+)$/);
      if (match) {
        return match[1].trim().replace(/^['"]|['"]$/g, '').replace(/\/+$/, '');
      }
    }
  }
  return 'https://mydishwizard.com';
}

const SITE_ORIGIN = loadSiteOriginFromEnv();

let ROUTE_SEO; // loaded from src/seo/routeSeo.ts (single source of truth) once Vite SSR is up


const escapeHtml = (str) =>
  str
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');

if (!fs.existsSync(baseHtmlPath)) {
  console.error('dist/index.html not found. Run vite build first.');
  process.exit(1);
}

const baseHtml = fs.readFileSync(baseHtmlPath, 'utf8');

// Render the real React pages (src/ssr-entry.tsx) to HTML so crawlers get the same content users
// see, with no duplicated copy to keep in sync. A failure on one page keeps the old placeholder.
const renderedBodies = new Map();
const viteServer = await createServer({
  root: rootDir,
  server: { middlewareMode: true },
  appType: 'custom',
  logLevel: 'error',
});
try {
  ROUTE_SEO = (await viteServer.ssrLoadModule('/src/seo/routeSeo.ts')).ROUTE_SEO_LIST;
  const ssr = await viteServer.ssrLoadModule('/src/ssr-entry.tsx');
  for (const routePath of ['/', ...ROUTE_SEO.map((r) => r.path)]) {
    try {
      renderedBodies.set(routePath, await ssr.render(routePath));
    } catch (err) {
      console.warn(`SSR failed for ${routePath}, keeping placeholder:`, err.message);
    }
  }
} finally {
  await viteServer.close();
}

for (const route of ROUTE_SEO) {
  const canonical = `${SITE_ORIGIN}${route.canonicalPath || route.path}`;
  const titleEsc = escapeHtml(route.title);
  const descEsc = escapeHtml(route.description);
  const kwEsc = escapeHtml(route.keywords);
  const h1Esc = escapeHtml(route.h1);

  let html = baseHtml
    .replace(/<title>[\s\S]*?<\/title>/i, `<title>${titleEsc}</title>`)
    .replace(
      /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/i,
      `<meta name="description" content="${descEsc}" />`
    )
    .replace(
      /<meta\s+name="keywords"\s+content="[^"]*"\s*\/?>/i,
      `<meta name="keywords" content="${kwEsc}" />`
    )
    .replace(
      /<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/i,
      `<link rel="canonical" href="${canonical}" />`
    )
    .replace(
      /<meta\s+property="og:title"\s+content="[^"]*"\s*\/?>/i,
      `<meta property="og:title" content="${titleEsc}" />`
    )
    .replace(
      /<meta\s+property="og:description"\s+content="[^"]*"\s*\/?>/i,
      `<meta property="og:description" content="${descEsc}" />`
    )
    .replace(
      /<meta\s+property="og:url"\s+content="[^"]*"\s*\/?>/i,
      `<meta property="og:url" content="${canonical}" />`
    )
    .replace(
      /<meta\s+name="twitter:title"\s+content="[^"]*"\s*\/?>/i,
      `<meta name="twitter:title" content="${titleEsc}" />`
    )
    .replace(
      /<meta\s+name="twitter:description"\s+content="[^"]*"\s*\/?>/i,
      `<meta name="twitter:description" content="${descEsc}" />`
    )
    .replace(
      /<h1([^>]*)>[\s\S]*?<\/h1>/i,
      `<h1$1>${h1Esc}</h1>`
    );

  if (renderedBodies.has(route.path)) html = injectRootBody(html, renderedBodies.get(route.path));

  if (!renderedBodies.has(route.path)) html = injectRootBody(html, `<h1>${h1Esc}</h1>`); // visible fallback if SSR failed

  const targetDir = path.join(distDir, route.path.replace(/^\/+/, ''));
  fs.mkdirSync(targetDir, { recursive: true });
  fs.writeFileSync(path.join(targetDir, 'index.html'), html, 'utf8');
}

// Homepage: dist/index.html is also the SPA fallback for private routes; React replaces the body on mount.
if (renderedBodies.has('/')) fs.writeFileSync(baseHtmlPath, injectRootBody(baseHtml, renderedBodies.get('/')), 'utf8');

// Keep dist/sitemap.xml and dist/robots.txt synced with VITE_SITE_URL
const sitemapUrls = [
  { path: '/', changefreq: 'daily', priority: '1.0' },
  { path: '/explore-recipes', changefreq: 'daily', priority: '0.9' },
  { path: '/blog', changefreq: 'daily', priority: '0.9' },
  { path: '/How-it-Works', changefreq: 'weekly', priority: '0.8' },
  { path: '/nutritional-scoring', changefreq: 'weekly', priority: '0.8' },
  { path: '/ai-personalization', changefreq: 'weekly', priority: '0.8' },
  { path: '/speed-efficiency', changefreq: 'weekly', priority: '0.8' },
  { path: '/help-center', changefreq: 'monthly', priority: '0.5' },
  { path: '/about-us', changefreq: 'monthly', priority: '0.5' },
  { path: '/contact-us', changefreq: 'monthly', priority: '0.5' },
  { path: '/privacy-policy', changefreq: 'monthly', priority: '0.4' },
  { path: '/terms-of-service', changefreq: 'monthly', priority: '0.4' },
  { path: '/disclaimer', changefreq: 'monthly', priority: '0.4' },
];

const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${sitemapUrls
  .map(
    (u) =>
      `  <url>\n    <loc>${SITE_ORIGIN}${u.path}</loc>\n    <changefreq>${u.changefreq}</changefreq>\n    <priority>${u.priority}</priority>\n  </url>`
  )
  .join('\n')}\n</urlset>\n`;
fs.writeFileSync(path.join(distDir, 'sitemap.xml'), sitemapXml, 'utf8');

const robotsTxt = `User-agent: *
Allow: /
Allow: /explore-recipes
Allow: /How-it-Works
Allow: /nutritional-scoring
Allow: /ai-personalization
Allow: /speed-efficiency
Allow: /blog
Allow: /help-center
Allow: /about-us
Allow: /contact-us
Allow: /privacy-policy
Allow: /terms-of-service
Allow: /disclaimer

Disallow: /admin
Disallow: /recipe-configuration-chat
Disallow: /ai-menu
Disallow: /saved-recipes
Disallow: /meal-plan
Disallow: /share-masterpiece
Disallow: /manage-blog-post
Disallow: /recipe-details

Sitemap: ${SITE_ORIGIN}/sitemap.xml
Sitemap: ${SITE_ORIGIN}/sitemap-blog.xml
`;
fs.writeFileSync(path.join(distDir, 'robots.txt'), robotsTxt, 'utf8');

// sitemap-blog.xml: built from the public community feed. Always emits valid XML
// (empty urlset if the API is unreachable) so Search Console never gets index.html back.
const escXml = (v) => v.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
let blogPaths = [];
try {
  let apiBase = process.env.VITE_API_BASE_URL;
  if (!apiBase) {
    for (const envFile of ['.env.local', '.env']) {
      const envPath = path.join(rootDir, envFile);
      if (!fs.existsSync(envPath)) continue;
      const m = fs.readFileSync(envPath, 'utf8').match(/^VITE_API_BASE_URL\s*=\s*(.+)$/m);
      if (m) { apiBase = m[1].trim().replace(/^['"]|['"]$/g, ''); break; }
    }
  }
  if (apiBase) {
    const res = await fetch(`${apiBase.replace(/\/+$/, '')}/get-community-feed`, { signal: AbortSignal.timeout(15000) });
    const json = await res.json();
    if (json?.status === 'success' && Array.isArray(json.data)) {
      const seen = new Set();
      for (const p of json.data) {
        if (!p?.menu_name) continue;
        const slug = encodeURIComponent(p.menu_name.toLowerCase().trim().replace(/\s+/g, '-'));
        seen.add(`/blog/${slug}`);
      }
      blogPaths = [...seen];
    }
  }
} catch (err) {
  console.warn('sitemap-blog.xml: could not fetch community feed, writing empty sitemap:', err.message);
}
const blogSitemapXml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${blogPaths
  .map((u) => `  <url>\n    <loc>${escXml(SITE_ORIGIN + u)}</loc>\n    <changefreq>weekly</changefreq>\n    <priority>0.6</priority>\n  </url>`)
  .join('\n')}${blogPaths.length ? '\n' : ''}</urlset>\n`;
fs.writeFileSync(path.join(distDir, 'sitemap-blog.xml'), blogSitemapXml, 'utf8');

console.log(`Generated static SEO HTML for ${ROUTE_SEO.length} routes + sitemap.xml + sitemap-blog.xml (${blogPaths.length} posts) + robots.txt (${SITE_ORIGIN}); pre-rendered body for ${renderedBodies.size} pages.`);
