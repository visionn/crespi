// Generates static, crawlable HTML pages for the crespi site.
//
// The React app is a single-page 3D experience whose content is loaded at
// runtime, so search engines would otherwise see almost no text. This script
// runs AFTER `vite build` and writes plain-HTML pages for the home (Italian
// and English) and for every monument (Italian and English) directly into
// `dist/`, each with full metadata, structured data, breadcrumbs and the real
// descriptive text. It also regenerates the sitemap.
//
// Usage: node scripts/generate-seo-pages.mjs
// (invoked automatically by `npm run build`)

import { readFile, writeFile, mkdir, copyFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { BASE_URL, PLACE, MONUMENTS, HOME } from './seo-data.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const DIST = path.join(ROOT, 'dist');
const ASSETS = path.join(ROOT, 'src', 'assets');

// --- small helpers ---------------------------------------------------------

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// Very small markdown renderer: supports paragraphs, **bold** and headings.
function markdownToHtml(markdown) {
  const blocks = String(markdown)
    .replace(/\r\n/g, '\n')
    .trim()
    .split(/\n\s*\n/);

  const renderInline = text =>
    escapeHtml(text)
      .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
      .replace(/^### (.*)$/gm, '<h2>$1</h2>');

  return blocks
    .map(block => {
      const trimmed = block.trim();
      const heading = trimmed.match(/^### (.+)$/);
      if (heading) {
        return `<h2>${renderInline(heading[1])}</h2>`;
      }
      const paragraph = trimmed.replace(/\n/g, ' ').trim();
      return `<p>${renderInline(paragraph)}</p>`;
    })
    .join('\n');
}

async function readMarkdown(configKey, file, language) {
  // Only Italian body copy exists; English pages intentionally keep it.
  const rel = path.join(ASSETS, 'text', 'ita', configKey, `${file}.md`);
  try {
    return await readFile(rel, 'utf8');
  } catch {
    return '';
  }
}

function isHtmlSafe(value) {
  return /^[a-z0-9-]+$/i.test(value);
}

// --- structured data -------------------------------------------------------

function monumentJsonLd(monument, localized, url, image, inLanguage) {
  const itemList = [
    { '@type': 'ListItem', position: 1, name: 'Crespi d\'Adda', item: `${BASE_URL}/` },
    {
      '@type': 'ListItem',
      position: 2,
      name: localized.menu,
      item: url,
    },
  ];

  return [
    {
      '@context': 'https://schema.org',
      '@type': 'TouristAttraction',
      name: localized.h1,
      description: localized.metaDescription,
      url,
      image,
      isAccessibleForFree: true,
      inLanguage,
      geo: {
        '@type': 'GeoCoordinates',
        latitude: PLACE.latitude,
        longitude: PLACE.longitude,
      },
      address: {
        '@type': 'PostalAddress',
        addressLocality: PLACE.address.addressLocality,
        addressRegion: PLACE.address.addressRegion,
        postalCode: PLACE.address.postalCode,
        addressCountry: PLACE.address.addressCountry,
      },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: itemList,
    },
  ];
}

// --- HTML head -------------------------------------------------------------

function head({ title, description, canonical, hreflang, og, image, type, lang }) {
  const hreflangLinks = Object.entries(hreflang)
    .map(([code, href]) => `<link rel="alternate" hreflang="${code}" href="${href}" />`)
    .join('\n    ');

  return `  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${escapeHtml(title)}</title>
    <meta name="description" content="${escapeHtml(description)}" />
    <meta name="robots" content="index, follow" />
    <link rel="canonical" href="${canonical}" />
    ${hreflangLinks}
    <meta name="author" content="visionn" />
    <meta name="theme-color" content="#fcfaf6" />
    <meta property="og:type" content="${type}" />
    <meta property="og:site_name" content="crespi" />
    <meta property="og:title" content="${escapeHtml(og.title)}" />
    <meta property="og:description" content="${escapeHtml(og.description)}" />
    <meta property="og:url" content="${canonical}" />
    <meta property="og:image" content="${image}" />
    <meta property="og:locale" content="${lang}" />
    <meta property="og:locale:alternate" content="${lang === 'it_IT' ? 'en_US' : 'it_IT'}" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${escapeHtml(og.title)}" />
    <meta name="twitter:description" content="${escapeHtml(og.description)}" />
    <meta name="twitter:image" content="${image}" />
    <link rel="icon" href="/crespi/favicon.ico" />
    <link rel="stylesheet" href="/crespi/seo.css" />
  </head>`;
}

// --- page templates --------------------------------------------------------

function breadcrumbHtml(items) {
  const ol = items
    .map(
      item =>
        `<li>${item.href ? `<a href="${item.href}">${escapeHtml(item.label)}</a>` : escapeHtml(item.label)}</li>`,
    )
    .join('\n        ');
  return `<nav class="breadcrumb" aria-label="Percorso">
      <ol>
        ${ol}
      </ol>
    </nav>`;
}

function headerHtml(language) {
  const itaPath = `${BASE_URL}/`;
  const engPath = `${BASE_URL}/en/`;
  const home = language === 'eng' ? engPath : itaPath;
  return `<header class="site-header">
    <div class="site-header__inner">
      <a class="brand" href="${home}">crespi</a>
      <nav class="lang" aria-label="Lingua / Language">
        <a href="${itaPath}" aria-current="${language === 'eng' ? 'false' : 'true'}">IT</a>
        <a href="${engPath}" aria-current="${language === 'eng' ? 'true' : 'false'}">EN</a>
      </nav>
    </div>
  </header>`;
}

function monumentsNavHtml(activeSlug, localizedHome, language) {
  const base = language === 'eng' ? `${BASE_URL}/en/monumenti/` : `${BASE_URL}/monumenti/`;
  const links = MONUMENTS.map(m => {
    const label = language === 'eng' ? m.eng.menu : m.ita.menu;
    const active = m.slug === activeSlug ? ' aria-current="true"' : '';
    return `<a href="${base}${m.slug}/"${active}>${escapeHtml(label)}</a>`;
  }).join('\n        ');
  return `<nav class="monuments" aria-label="${escapeHtml(localizedHome.navLabel)}">
      <p class="monuments__title">${escapeHtml(localizedHome.navLabel)}</p>
      <div class="monuments__grid">
        ${links}
      </div>
    </nav>`;
}

function footerHtml(language) {
  const home = language === 'eng' ? `${BASE_URL}/en/` : `${BASE_URL}/`;
  return `<footer class="site-footer">
    <p><strong>crespi</strong> — ${escapeHtml(PLACE.name)}, ${escapeHtml(PLACE.province)}, ${escapeHtml(PLACE.region)} · Patrimonio UNESCO dal ${PLACE.unescoYear}</p>
    <p>Progetto open source · <a href="${home}">${escapeHtml(home)}</a></p>
  </footer>`;
}

// --- monument page ---------------------------------------------------------

async function buildMonumentPage(monument, language) {
  const localized = monument[language];
  const body = (
    await Promise.all(monument.bodyFiles.map(f => readMarkdown(monument.configKey, f, language)))
  ).join('\n');
  const bodyHtml = markdownToHtml(body);

  const lang = language === 'eng' ? 'en' : 'it';
  const htmlLang = language === 'eng' ? 'en' : 'it';
  const pathLang = language === 'eng' ? 'en' : '';
  const base = `${BASE_URL}${pathLang ? `/${pathLang}` : ''}`;
  const url = `${base}/monumenti/${monument.slug}/`;
  const image = monument.hero
    ? `${BASE_URL}/img/monumenti/${monument.slug}.jpg`
    : `${BASE_URL}/img/monumenti/${MONUMENTS.find(m => m.hero)?.slug}.jpg`;
  const homeLocalized = HOME[language];

  const hreflang = {
    'it-IT': `${BASE_URL}/monumenti/${monument.slug}/`,
    en: `${BASE_URL}/en/monumenti/${monument.slug}/`,
    'x-default': `${BASE_URL}/monumenti/${monument.slug}/`,
  };

  const jsonLd = monumentJsonLd(monument, localized, url, image, htmlLang);
  const jsonLdScript = jsonLd
    .map(data => `  <script type="application/ld+json">${JSON.stringify(data)}</script>`)
    .join('\n');

  const breadcrumb = breadcrumbHtml([
    { label: 'Crespi d\'Adda', href: base + '/' },
    { label: localized.menu },
  ]);

  const figure = monument.hero
    ? `<figure class="figure">
        <img
          src="${image}"
          alt="${escapeHtml(localized.h1)} — ${escapeHtml(PLACE.name)}"
          width="1200"
          height="675"
        />
      </figure>`
    : '';

  const page = `<!DOCTYPE html>
<html lang="${htmlLang}">
${head({
  title: localized.title,
  description: localized.metaDescription,
  canonical: url,
  hreflang,
  og: { title: localized.title, description: localized.metaDescription },
  image,
  type: 'website',
  lang: lang === 'en' ? 'en_US' : 'it_IT',
})}
  <body>
    ${headerHtml(language)}
    <div class="container">
      ${breadcrumb}
      <section class="hero">
        <p class="hero__eyebrow">${escapeHtml(PLACE.name)} · Patrimonio UNESCO</p>
        <h1>${escapeHtml(localized.h1)}</h1>
        <p class="lead">${escapeHtml(localized.lead)}</p>
      </section>
      ${figure}
      <article class="article">
${bodyHtml}
      </article>
      ${monumentsNavHtml(monument.slug, homeLocalized, language)}
      <a class="cta" href="${pathLang ? base + '/' : BASE_URL + '/'}">${escapeHtml(language === 'eng' ? HOME.eng.cta : HOME.ita.cta)}</a>
    </div>
    ${footerHtml(language)}
${jsonLdScript}
  </body>
</html>
`;
  return { url, page };
}

// --- sitemap ---------------------------------------------------------------

function buildSitemap() {
  const urls = [];
  for (const language of ['ita']) {
    urls.push(buildHomePageUrl(language));
    for (const m of MONUMENTS) {
      urls.push(buildMonumentUrl(m, language));
    }
  }
  // De-duplicate while preserving order.
  const seen = new Set();
  const unique = urls.filter(u => (seen.has(u) ? false : (seen.add(u), true)));

  const entries = unique
    .map(u => {
      const lastmod = new Date().toISOString().slice(0, 10);
      return `  <url>
    <loc>${u}</loc>
    <lastmod>${lastmod}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>${u === `${BASE_URL}/` ? '1.0' : u.includes('/monumenti/') ? '0.8' : '0.7'}</priority>
  </url>`;
    })
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:xhtml="http://www.w3.org/1999/xhtml">
${entries}
</urlset>
`;
}

function buildHomePageUrl(language) {
  return language === 'eng' ? `${BASE_URL}/en/` : `${BASE_URL}/`;
}

function buildMonumentUrl(monument, language) {
  const pathLang = language === 'eng' ? '/en' : '';
  return `${BASE_URL}${pathLang}/monumenti/${monument.slug}/`;
}

// --- main ------------------------------------------------------------------

async function copyHeroImages() {
  const outDir = path.join(DIST, 'img', 'monumenti');
  await mkdir(outDir, { recursive: true });
  for (const m of MONUMENTS) {
    if (!m.hero) continue;
    const src = path.join(ROOT, m.hero);
    if (!existsSync(src)) {
      console.warn(`[seo] missing hero image: ${src}`);
      continue;
    }
    await copyFile(src, path.join(outDir, `${m.slug}.jpg`));
  }
}

async function main() {
  if (!existsSync(DIST)) {
    throw new Error('dist/ not found. Run `vite build` before generate-seo-pages.mjs.');
  }

  await copyHeroImages();

  // The home page is built by Vite as the React SPA, so here we only generate
  // the static monument pages and the sitemap. English is currently disabled,
  // so we generate Italian pages only.
  const languages = ['ita'];
  const jobs = [];
  for (const m of MONUMENTS) {
    for (const language of languages) {
      jobs.push(buildMonumentPage(m, language));
    }
  }

  const results = await Promise.all(jobs);
  for (const { url, page } of results) {
    const rel = new URL(url).pathname; // e.g. /crespi/monumenti/fabbrica/
    const outRel = rel.replace(/^\/crespi\//, '');
    const file = path.join(DIST, outRel, 'index.html');
    await mkdir(path.dirname(file), { recursive: true });
    await writeFile(file, page, 'utf8');
    console.log(`[seo] wrote ${outRel}index.html`);
  }

  await writeFile(path.join(DIST, 'sitemap.xml'), buildSitemap(), 'utf8');
  console.log('[seo] wrote sitemap.xml');
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
