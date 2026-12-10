import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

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

const ROUTE_SEO = [
  {
    path: '/explore-recipes',
    title: 'Explore Recipes — Easy Homemade Dishes | MyDishWizard',
    description:
      'Discover easy homemade recipes across Indian-Sub, Oriental, European, and Mediterranean cuisines crafted from everyday kitchen ingredients.',
    keywords:
      'easy homemade recipes, quick dinner ideas by ingredients, healthy Indian and European recipes, 30 minute meals, MyDishWizard explore recipes',
    h1: 'Explore Recipes on MyDishWizard',
  },
  {
    path: '/How-it-Works',
    title: 'How It Works — Step-by-Step Recipe Maker | MyDishWizard',
    description:
      'Learn how MyDishWizard turns your available pantry ingredients, spices, and cooking time into custom step-by-step recipes and weekly meal plans.',
    keywords:
      'how ingredient recipe generator works, step by step meal planning tool, smart pantry cooking guide, cook with leftover ingredients',
    h1: 'How MyDishWizard Works',
  },
  {
    path: '/nutritional-scoring',
    title: 'Nutritional Scoring & Family Suitability | MyDishWizard',
    description:
      'Get instant calories, protein, carbs, fat, fiber per serving and age-group meal suitability insights for every dish you cook.',
    keywords:
      'recipe nutrition calculator, calories protein carbs fiber per serving, family meal suitability checker, healthy dish nutrition breakdown',
    h1: 'Nutritional Scoring & Meal Suitability',
  },
  {
    path: '/ai-personalization',
    title: 'Dr. Foodie — Personalized Cuisine Recipes | MyDishWizard',
    description:
      'Chat with Dr. Foodie to match your exact ingredients, spice rack, servings, and cuisine preferences into tailor-made dishes.',
    keywords:
      'personalized recipe assistant, custom spice and cuisine recipe maker, smart cooking assistant Dr. Foodie, kitchen integrations',
    h1: 'Dr. Foodie Personalized Recipe Assistant',
  },
  {
    path: '/speed-efficiency',
    title: 'Speed & Efficiency — Fast Fridge Recipes | MyDishWizard',
    description:
      'Find quick weekday dinner ideas and instant recipes from ingredients already in your fridge—saving time and reducing food waste.',
    keywords:
      'instant recipe finder, fast meal planning app, quick cooking ideas from fridge, quick weekday dinner planner',
    h1: 'Fast Recipe Ideas from Your Fridge',
  },
  {
    path: '/blog',
    title: 'Community Kitchen Stories & Recipes | MyDishWizard',
    description:
      'Explore real homemade dishes, taste ratings, and cooking stories shared by home cooks in the MyDishWizard community.',
    keywords:
      'home cook recipe community, share homemade dish stories, cooking reviews and kitchen stories, real user dish photos',
    h1: 'MyDishWizard Community Kitchen Stories',
  },
  {
    path: '/help-center',
    title: 'Help Center & FAQ — Getting Started | MyDishWizard',
    description:
      'Find answers to common questions about MyDishWizard recipe generation, Dr. Foodie assistant, meal planning, and account settings.',
    keywords: 'MyDishWizard help center, recipe generator FAQ, kitchen planner support',
    h1: 'MyDishWizard Help Center',
  },
  {
    path: '/contact-us',
    title: 'Contact Us — Support & Feedback | MyDishWizard',
    description:
      'Reach out to the MyDishWizard team for recipe feedback, technical support, partnerships, or feature requests.',
    keywords: 'MyDishWizard contact, recipe app support, culinary feedback',
    h1: 'Contact MyDishWizard',
  },
  {
    path: '/privacy-policy',
    title: 'Privacy Policy — Data & Security | MyDishWizard',
    description:
      'Read how MyDishWizard collects, uses, and protects your personal information, saved recipes, and meal planning data.',
    keywords: 'MyDishWizard privacy policy, recipe app data security',
    h1: 'MyDishWizard Privacy Policy',
  },
  {
    path: '/disclaimer',
    title: 'Disclaimer — Nutrition & Recipe Guidance | MyDishWizard',
    description:
      'Read the MyDishWizard disclaimer regarding recipe suggestions, nutritional estimates, allergen awareness, and general culinary information.',
    keywords: 'MyDishWizard disclaimer, recipe nutrition disclaimer, food allergy notice',
    h1: 'MyDishWizard Disclaimer',
  },
  {
    path: '/terms-of-service',
    title: 'Terms of Service — Usage & Guidelines | MyDishWizard',
    description:
      'Review the MyDishWizard Terms of Service covering account usage, recipe generation, community sharing guidelines, and service terms.',
    keywords: 'MyDishWizard terms of service, terms and conditions, recipe platform rules',
    h1: 'MyDishWizard Terms of Service',
  },
  {
    path: '/about-us',
    title: 'About Us — Our Kitchen Mission | MyDishWizard',
    description:
      'Learn about MyDishWizard, our mission to reduce food waste, and how Dr. Foodie helps home cooks turn everyday ingredients into nutritious meals.',
    keywords: 'about MyDishWizard, smart kitchen mission, reduce food waste cooking app',
    h1: 'About MyDishWizard',
  },
  {
    path: '/faq',
    title: 'FAQ & Help Center — Common Questions | MyDishWizard',
    description:
      'Find answers to frequently asked questions about MyDishWizard recipe generation, Dr. Foodie assistant, meal planning, and account settings.',
    keywords: 'MyDishWizard FAQ, recipe generator questions, kitchen planner help',
    h1: 'MyDishWizard FAQ & Help Center',
  },
];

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

for (const route of ROUTE_SEO) {
  const canonical = `${SITE_ORIGIN}${route.path}`;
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

  const targetDir = path.join(distDir, route.path.replace(/^\/+/, ''));
  fs.mkdirSync(targetDir, { recursive: true });
  fs.writeFileSync(path.join(targetDir, 'index.html'), html, 'utf8');
}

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
  { path: '/faq', changefreq: 'monthly', priority: '0.5' },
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
Allow: /faq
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

console.log(`Generated static SEO HTML for ${ROUTE_SEO.length} routes + sitemap.xml + robots.txt (${SITE_ORIGIN}).`);
