// Stardust extract — multi-page run for Hirslanden
import { chromium } from 'playwright';
import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';

const ORIGIN = 'https://www.hirslanden.ch';
const OUT = '/Users/paolo/stardust/migrate-hirslanden/stardust/current';

const PAGES = [
  { slug: 'home',                       url: '/de/corporate.html' },
  { slug: 'kliniken',                   url: '/de/corporate/kliniken-und-zentren/kliniken.html' },
  { slug: 'hirslanden-in-ihrer-naehe',  url: '/de/corporate/kliniken-und-zentren/hirslanden-in-ihrer-naehe.html' },
  { slug: 'onkologie',                  url: '/de/corporate/fachgebiete/onkologie.html' },
  { slug: 'brustkrebs',                 url: '/de/corporate/krankheitsbilder/brustkrebs.html' },
  { slug: 'dr-med-jean-pierre-elsig',   url: '/de/corporate/aerzte/3/dr-med-jean-pierre-elsig.html' },
  { slug: 'healthline',                 url: '/de/corporate/ueber-uns/kontakt/healthline.html' },
  { slug: 'medien-und-news',            url: '/de/corporate/medien-und-news.html' },
  { slug: 'karrierepfade',              url: '/de/corporate/jobs-und-karriere/karrierepfade.html' },
  { slug: 'news-imageable-genome',      url: '/de/corporate/medien-und-news/medienmitteilungen-und-news/identifikation-des-imageable-genome-eroeffnet-neue-Ansaetze-fuer-die-medizinische-bildgebende-diagnostik.html' },
];

const tryConsentDismiss = async (page) => {
  const selectors = [
    'button#onetrust-accept-btn-handler',
    'button[aria-label*="accept" i]',
    'button:has-text("Alle akzeptieren")',
    'button:has-text("Alle Cookies akzeptieren")',
    'button:has-text("Akzeptieren")',
    'button:has-text("Zustimmen")',
  ];
  for (const sel of selectors) {
    try {
      const el = await page.locator(sel).first();
      if (await el.isVisible({ timeout: 500 }).catch(() => false)) {
        await el.click({ timeout: 1500 }).catch(() => {});
        return sel;
      }
    } catch {}
  }
  return null;
};

const captureInPage = async (page) => page.evaluate(() => {
  const text = (el) => (el?.innerText || '').trim();
  const headings = Array.from(document.querySelectorAll('h1, h2, h3, h4')).map(h => ({
    level: Number(h.tagName.slice(1)),
    text: text(h),
    id: h.id || null,
  })).filter(h => h.text);

  const landmarks = Array.from(document.querySelectorAll('header, nav, main, section, footer, aside, [role]')).slice(0, 200).map(el => ({
    tag: el.tagName.toLowerCase(),
    role: el.getAttribute('role'),
    ariaLabel: el.getAttribute('aria-label'),
    innerTextLen: (el.innerText || '').length,
  }));

  const ctas = Array.from(document.querySelectorAll('a, button')).map(el => {
    const label = text(el);
    const href = el.getAttribute('href');
    const cls = el.className && typeof el.className === 'string' ? el.className : '';
    const isButton = el.tagName === 'BUTTON' || /btn|button|cta/i.test(cls) || el.getAttribute('role') === 'button';
    return { label, href, isButton, classes: cls.slice(0, 120) };
  }).filter(c => c.label && c.label.length < 80);

  const links = Array.from(document.querySelectorAll('a[href]')).map(a => ({
    label: text(a).slice(0, 80),
    href: a.href,
    internal: a.host === location.host,
  }));

  const forms = Array.from(document.querySelectorAll('form')).map(f => ({
    action: f.getAttribute('action'),
    method: f.getAttribute('method'),
    fields: Array.from(f.querySelectorAll('input, select, textarea')).map(i => ({
      type: i.type || i.tagName.toLowerCase(),
      name: i.name,
      placeholder: i.placeholder,
      ariaLabel: i.getAttribute('aria-label'),
    })),
  }));

  const images = Array.from(document.querySelectorAll('img')).map(img => ({
    src: img.currentSrc || img.src,
    srcset: img.srcset || null,
    alt: img.alt,
    width: img.naturalWidth,
    height: img.naturalHeight,
    rect: (() => { const r = img.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height }; })(),
  })).filter(i => i.src);

  const bgs = [];
  const seen = new Set();
  document.querySelectorAll('*').forEach(el => {
    const cs = getComputedStyle(el);
    const bgi = cs.backgroundImage;
    if (bgi && bgi !== 'none') {
      const m = bgi.match(/url\(["']?([^"')]+)["']?\)/g);
      if (m) m.forEach(u => {
        const url = u.replace(/url\(["']?|["']?\)/g, '');
        if (!seen.has(url) && /\.(jpg|jpeg|png|webp|svg|avif)/i.test(url)) {
          seen.add(url);
          const r = el.getBoundingClientRect();
          bgs.push({ url, tag: el.tagName.toLowerCase(), cls: (el.className && typeof el.className === 'string' ? el.className : '').slice(0, 80), rect: { x: r.x, y: r.y, w: r.width, h: r.height } });
        }
      });
    }
    for (const pseudo of ['::before', '::after']) {
      const ps = getComputedStyle(el, pseudo);
      const pbgi = ps.backgroundImage;
      if (pbgi && pbgi !== 'none' && pbgi.includes('url(')) {
        const m = pbgi.match(/url\(["']?([^"')]+)["']?\)/g);
        if (m) m.forEach(u => {
          const url = u.replace(/url\(["']?|["']?\)/g, '');
          if (!seen.has(url)) { seen.add(url); bgs.push({ url, pseudo, tag: el.tagName.toLowerCase() }); }
        });
      }
    }
  });

  const colorCounts = {}, fontCounts = {}, radiusCounts = {}, shadowCounts = {}, fontSizeCounts = {};
  document.querySelectorAll('*').forEach(el => {
    const cs = getComputedStyle(el);
    const bg = cs.backgroundColor, fg = cs.color, ff = cs.fontFamily, fs = cs.fontSize, br = cs.borderRadius, sh = cs.boxShadow;
    if (bg && !bg.includes('rgba(0, 0, 0, 0)')) colorCounts[bg] = (colorCounts[bg] || 0) + 1;
    if (fg) colorCounts[fg] = (colorCounts[fg] || 0) + 1;
    if (ff) fontCounts[ff] = (fontCounts[ff] || 0) + 1;
    if (fs) fontSizeCounts[fs] = (fontSizeCounts[fs] || 0) + 1;
    if (br && br !== '0px') radiusCounts[br] = (radiusCounts[br] || 0) + 1;
    if (sh && sh !== 'none') shadowCounts[sh] = (shadowCounts[sh] || 0) + 1;
  });

  const meta = {
    title: document.title,
    description: document.querySelector('meta[name="description"]')?.content,
    ogTitle: document.querySelector('meta[property="og:title"]')?.content,
    ogDescription: document.querySelector('meta[property="og:description"]')?.content,
    ogImage: document.querySelector('meta[property="og:image"]')?.content,
    themeColor: document.querySelector('meta[name="theme-color"]')?.content,
    lang: document.documentElement.lang,
  };

  const heroCandidates = [];
  images.forEach(i => { if (i.rect.y < 800 && i.rect.w > 400) heroCandidates.push({ kind: 'img', url: i.src, area: i.rect.w * i.rect.h, alt: i.alt }); });
  bgs.forEach(b => { if (b.rect && b.rect.y < 800 && b.rect.w > 400) heroCandidates.push({ kind: 'bg', url: b.url, area: b.rect.w * b.rect.h }); });
  heroCandidates.sort((a, b) => b.area - a.area);

  const hero = document.querySelector('h1');
  const firstP = document.querySelector('main p, section p, article p');

  // Body paragraphs (structured)
  const bodyParas = Array.from(document.querySelectorAll('main p, article p, section p'))
    .map(p => text(p)).filter(t => t.length > 30).slice(0, 30);

  // FAQ Q/A
  const faqs = Array.from(document.querySelectorAll('details, [class*="faq" i], [class*="accordion" i]')).slice(0, 20).map(d => {
    const q = d.querySelector('summary, [class*="question" i], h3, h4');
    const a = d.querySelector('p, [class*="answer" i]');
    return { q: q ? text(q) : null, a: a ? text(a).slice(0, 800) : null };
  }).filter(x => x.q);

  const sections = Array.from(document.querySelectorAll('main > section, main > div > section, body section, [class*="section"]')).slice(0, 40).map(s => {
    const h = s.querySelector('h1, h2, h3');
    return {
      heading: h ? text(h) : null,
      innerTextLen: (s.innerText || '').length,
      innerText: (s.innerText || '').slice(0, 1500),
      cls: (s.className && typeof s.className === 'string' ? s.className.slice(0, 100) : ''),
    };
  });

  const logoEl = document.querySelector('a[href="/"] img, a[href*="/de/corporate"] img, header img[alt*="logo" i], header svg, [class*="logo" i] img, img[alt*="hirslanden" i]');
  let logo = null;
  if (logoEl) {
    if (logoEl.tagName === 'IMG') logo = { kind: 'img', src: logoEl.currentSrc || logoEl.src, alt: logoEl.alt };
    else if (logoEl.tagName.toLowerCase() === 'svg') logo = { kind: 'svg', outerHTML: logoEl.outerHTML.slice(0, 5000) };
  }

  return {
    meta, headings, landmarks: landmarks.slice(0, 50), ctas, links: links.slice(0, 400),
    forms, images, bgs, sections, bodyParas, faqs,
    colorCounts, fontCounts, fontSizeCounts, radiusCounts, shadowCounts,
    heroCandidates: heroCandidates.slice(0, 10),
    logo,
    heroHeadline: hero ? text(hero) : null,
    firstParagraph: firstP ? text(firstP).slice(0, 600) : null,
    bodyInnerText: (document.body.innerText || '').slice(0, 20000),
  };
});

const main = async () => {
  const browser = await chromium.launch({ headless: true });
  const ctx = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 2,
    userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
    reducedMotion: 'reduce',
    locale: 'de-CH',
  });
  const page = await ctx.newPage();

  const fonts = [];
  page.on('response', async (res) => {
    const url = res.url();
    if (/\.(woff2|woff|ttf|otf)(\?|$)/i.test(url)) {
      try {
        const buf = await res.body();
        const hash = crypto.createHash('sha1').update(buf).digest('hex').slice(0, 8);
        const name = path.basename(new URL(url).pathname).split('?')[0] || `font-${hash}`;
        const filePath = path.join(OUT, 'assets/fonts', name);
        await fs.writeFile(filePath, buf).catch(() => {});
        fonts.push({ url, file: `assets/fonts/${name}`, hash });
      } catch {}
    }
  });

  const results = [];
  let consentMethodGlobal = null;

  for (const { slug, url } of PAGES) {
    const full = ORIGIN + url;
    const fetchStart = new Date();
    const t0 = Date.now();
    let httpStatus = null;
    let waitMode = 'medium';
    process.stdout.write(`[${slug}] navigating ${url} ... `);
    try {
      const resp = await page.goto(full, { waitUntil: 'domcontentloaded', timeout: 30000 });
      httpStatus = resp?.status() ?? null;
    } catch (e) {
      console.log(`FAIL ${e.message}`);
      results.push({ slug, url: full, error: e.message, httpStatus });
      continue;
    }
    try { await page.waitForLoadState('networkidle', { timeout: 8000 }); }
    catch { waitMode = 'medium(fallback)'; }
    if (!consentMethodGlobal) {
      consentMethodGlobal = await tryConsentDismiss(page);
      if (consentMethodGlobal) await page.waitForTimeout(800);
    }
    // scroll
    const vh = 900;
    for (let i = 1; i <= 4; i++) { await page.evaluate((y) => window.scrollTo(0, y), vh * i); await page.waitForTimeout(320); }
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(400);

    const waitMs = Date.now() - t0;
    await page.screenshot({ path: path.join(OUT, 'assets/screenshots', `${slug}.png`), fullPage: true }).catch(() => {});

    let data;
    try { data = await captureInPage(page); }
    catch (e) { console.log(`CAPTURE FAIL ${e.message}`); results.push({ slug, url: full, error: e.message, httpStatus, waitMs }); continue; }

    const provenance = {
      skill: 'stardust:extract',
      renderedBy: 'playwright',
      fetchedAt: fetchStart.toISOString(),
      waitMs,
      waitMode,
      httpStatus,
      consentMethod: consentMethodGlobal,
      url: full,
    };

    await fs.writeFile(path.join(OUT, 'pages', `${slug}.json`), JSON.stringify({ _provenance: provenance, ...data }, null, 2));
    console.log(`OK ${httpStatus} ${waitMs}ms ${waitMode}`);
    results.push({ slug, url: full, httpStatus, waitMs, waitMode });
  }

  // Aggregate brand surface across all pages
  const allColors = {}, allFonts = {}, allFontSizes = {}, allRadii = {}, allShadows = {};
  for (const { slug } of PAGES) {
    try {
      const j = JSON.parse(await fs.readFile(path.join(OUT, 'pages', `${slug}.json`), 'utf8'));
      for (const [k, v] of Object.entries(j.colorCounts || {})) allColors[k] = (allColors[k] || 0) + v;
      for (const [k, v] of Object.entries(j.fontCounts || {})) allFonts[k] = (allFonts[k] || 0) + v;
      for (const [k, v] of Object.entries(j.fontSizeCounts || {})) allFontSizes[k] = (allFontSizes[k] || 0) + v;
      for (const [k, v] of Object.entries(j.radiusCounts || {})) allRadii[k] = (allRadii[k] || 0) + v;
      for (const [k, v] of Object.entries(j.shadowCounts || {})) allShadows[k] = (allShadows[k] || 0) + v;
    } catch {}
  }
  const sortDesc = (obj) => Object.entries(obj).sort((a, b) => b[1] - a[1]);

  // Carry over the existing brand-extraction's voice/heroImage from home if available
  const homeJson = JSON.parse(await fs.readFile(path.join(OUT, 'pages', 'home.json'), 'utf8'));

  await fs.writeFile(
    path.join(OUT, '_brand-extraction.json'),
    JSON.stringify({
      _provenance: { skill: 'stardust:extract', fetchedAt: new Date().toISOString(), source: ORIGIN, aggregatedFrom: PAGES.map(p => p.slug) },
      logo: homeJson.logo,
      palette: sortDesc(allColors).slice(0, 30),
      type: { families: sortDesc(allFonts).slice(0, 10), sizes: sortDesc(allFontSizes).slice(0, 30), files: fonts },
      motifs: { radii: sortDesc(allRadii).slice(0, 12), shadows: sortDesc(allShadows).slice(0, 8) },
      voice: {
        heroHeadline: homeJson.heroHeadline,
        firstParagraph: homeJson.firstParagraph,
        ctaLabels: (homeJson.ctas || []).filter(c => c.label && c.label.length < 40).slice(0, 16).map(c => c.label),
        heroImage: (homeJson.heroCandidates || [])[0] || null,
        meta: homeJson.meta,
      },
      heroCandidates: homeJson.heroCandidates,
    }, null, 2)
  );

  await fs.writeFile(
    path.join(OUT, '_crawl-log.json'),
    JSON.stringify({
      _provenance: { skill: 'stardust:extract', fetchedAt: new Date().toISOString() },
      discovery: { method: 'sitemap+--pages', source: 'https://www.hirslanden.ch/sitemapindex.xml', fetchTechnique: 'headless' },
      consent: { method: consentMethodGlobal },
      crawl: { attempted: PAGES.length, succeeded: results.filter(r => r.httpStatus && !r.error).length, failures: results.filter(r => r.error) },
      pages: results,
    }, null, 2)
  );

  console.log('\nSummary:');
  results.forEach(r => console.log(`  ${r.slug.padEnd(36)} ${(r.httpStatus||'-')} ${(r.waitMs||'-')}ms ${r.waitMode||'-'}${r.error?(' ERR '+r.error.slice(0,60)):''}`));
  await browser.close();
};

main().catch(e => { console.error(e); process.exit(1); });
