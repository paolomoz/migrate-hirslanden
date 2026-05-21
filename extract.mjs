// Stardust extract — Hirslanden home page, single-page mode
import { chromium } from 'playwright';
import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';

const URL = 'https://www.hirslanden.ch/';
const OUT = '/Users/paolo/stardust/migrate-hirslanden/stardust/current';
const SLUG = 'home';

const tryConsentDismiss = async (page) => {
  const selectors = [
    'button#onetrust-accept-btn-handler',
    'button[aria-label*="accept" i]',
    'button:has-text("Accept all")',
    'button:has-text("Akzeptieren")',
    'button:has-text("Alle akzeptieren")',
    'button:has-text("Alle Cookies akzeptieren")',
    'button:has-text("Zustimmen")',
    '#CybotCookiebotDialogBodyButtonAccept',
    '#cookie-accept',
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

  // Network intercept: fonts
  const fonts = [];
  page.on('response', async (res) => {
    const url = res.url();
    if (/\.(woff2|woff|ttf|otf)(\?|$)/i.test(url)) {
      try {
        const buf = await res.body();
        const hash = crypto.createHash('sha1').update(buf).digest('hex').slice(0, 8);
        const ext = url.match(/\.(woff2|woff|ttf|otf)/i)[1];
        const name = path.basename(new URL(url).pathname).split('?')[0] || `font-${hash}.${ext}`;
        const filePath = path.join(OUT, 'assets/fonts', name);
        await fs.writeFile(filePath, buf);
        fonts.push({ url, file: `assets/fonts/${name}`, hash });
      } catch {}
    }
  });

  const fetchStart = new Date();
  const t0 = Date.now();
  let httpStatus = null;
  let waitMode = 'medium';

  try {
    const resp = await page.goto(URL, { waitUntil: 'domcontentloaded', timeout: 30000 });
    httpStatus = resp?.status() ?? null;
  } catch (e) {
    console.error('navigation error', e.message);
    process.exit(2);
  }

  // medium wait: networkidle with cap
  try {
    await page.waitForLoadState('networkidle', { timeout: 8000 });
  } catch {
    waitMode = 'medium(fallback)';
  }
  // consent
  const consentMethod = await tryConsentDismiss(page);
  if (consentMethod) await page.waitForTimeout(800);

  // scroll
  const vh = 900;
  for (let i = 1; i <= 4; i++) {
    await page.evaluate((y) => window.scrollTo(0, y), vh * i);
    await page.waitForTimeout(350);
  }
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(400);

  const waitMs = Date.now() - t0;

  // Screenshot
  await page.screenshot({ path: path.join(OUT, 'assets/screenshots', `${SLUG}.png`), fullPage: true });

  // Extract data in-page
  const data = await page.evaluate(() => {
    const text = (el) => (el?.innerText || '').trim();
    const cssVal = (el, prop) => {
      try { return getComputedStyle(el)[prop]; } catch { return null; }
    };

    // Headings outline
    const headings = Array.from(document.querySelectorAll('h1, h2, h3, h4')).map(h => ({
      level: Number(h.tagName.slice(1)),
      text: text(h),
      id: h.id || null,
    })).filter(h => h.text);

    // Landmarks
    const landmarks = Array.from(document.querySelectorAll('header, nav, main, section, footer, aside, [role]')).slice(0, 200).map(el => ({
      tag: el.tagName.toLowerCase(),
      role: el.getAttribute('role'),
      ariaLabel: el.getAttribute('aria-label'),
      innerTextLen: (el.innerText || '').length,
    }));

    // CTAs (buttons + a.btn / role=button)
    const ctas = Array.from(document.querySelectorAll('a, button')).map(el => {
      const label = text(el);
      const href = el.getAttribute('href');
      const cls = el.className && typeof el.className === 'string' ? el.className : '';
      const isButton = el.tagName === 'BUTTON' || /btn|button|cta/i.test(cls) || el.getAttribute('role') === 'button';
      return { label, href, isButton, classes: cls.slice(0, 120) };
    }).filter(c => c.label && c.label.length < 80);

    // Links inventory
    const links = Array.from(document.querySelectorAll('a[href]')).map(a => ({
      label: text(a).slice(0, 80),
      href: a.href,
      internal: a.host === location.host,
    }));

    // Forms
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

    // Images
    const images = Array.from(document.querySelectorAll('img')).map(img => ({
      src: img.currentSrc || img.src,
      srcset: img.srcset || null,
      alt: img.alt,
      width: img.naturalWidth,
      height: img.naturalHeight,
      rect: (() => { const r = img.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height }; })(),
    })).filter(i => i.src);

    // CSS background images
    const bgs = [];
    const seen = new Set();
    const walk = (el) => {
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
      // ::before/::after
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
    };
    document.querySelectorAll('*').forEach(walk);

    // Palette aggregation
    const colorCounts = {};
    const fontCounts = {};
    const radiusCounts = {};
    const shadowCounts = {};
    const fontSizeCounts = {};
    document.querySelectorAll('*').forEach(el => {
      const cs = getComputedStyle(el);
      const bg = cs.backgroundColor;
      const fg = cs.color;
      const ff = cs.fontFamily;
      const fs = cs.fontSize;
      const br = cs.borderRadius;
      const sh = cs.boxShadow;
      if (bg && !bg.includes('rgba(0, 0, 0, 0)')) colorCounts[bg] = (colorCounts[bg] || 0) + 1;
      if (fg) colorCounts[fg] = (colorCounts[fg] || 0) + 1;
      if (ff) fontCounts[ff] = (fontCounts[ff] || 0) + 1;
      if (fs) fontSizeCounts[fs] = (fontSizeCounts[fs] || 0) + 1;
      if (br && br !== '0px') radiusCounts[br] = (radiusCounts[br] || 0) + 1;
      if (sh && sh !== 'none') shadowCounts[sh] = (shadowCounts[sh] || 0) + 1;
    });

    // Meta
    const meta = {
      title: document.title,
      description: document.querySelector('meta[name="description"]')?.content,
      ogTitle: document.querySelector('meta[property="og:title"]')?.content,
      ogDescription: document.querySelector('meta[property="og:description"]')?.content,
      ogImage: document.querySelector('meta[property="og:image"]')?.content,
      themeColor: document.querySelector('meta[name="theme-color"]')?.content,
      lang: document.documentElement.lang,
    };

    // Hero: find largest above-fold image or background
    const heroCandidates = [];
    images.forEach(i => {
      if (i.rect.y < 800 && i.rect.w > 400) heroCandidates.push({ kind: 'img', url: i.src, area: i.rect.w * i.rect.h, alt: i.alt });
    });
    bgs.forEach(b => {
      if (b.rect && b.rect.y < 800 && b.rect.w > 400) heroCandidates.push({ kind: 'bg', url: b.url, area: b.rect.w * b.rect.h });
    });
    heroCandidates.sort((a, b) => b.area - a.area);

    // Logo
    const logoEl = document.querySelector('a[href="/"] img, a[href="/"] svg, header img[alt*="logo" i], header svg, [class*="logo" i] img, [class*="logo" i] svg, img[alt*="hirslanden" i]');
    let logo = null;
    if (logoEl) {
      if (logoEl.tagName === 'IMG') {
        logo = { kind: 'img', src: logoEl.currentSrc || logoEl.src, alt: logoEl.alt };
      } else if (logoEl.tagName === 'svg' || logoEl.tagName === 'SVG') {
        logo = { kind: 'svg', outerHTML: logoEl.outerHTML.slice(0, 5000) };
      }
    }

    // Voice samples
    const hero = document.querySelector('h1');
    const firstP = document.querySelector('main p, section p, article p');

    // Sections
    const sections = Array.from(document.querySelectorAll('main > section, main > div > section, body section, [class*="section"]')).slice(0, 30).map(s => {
      const h = s.querySelector('h1, h2, h3');
      return {
        heading: h ? text(h) : null,
        innerTextLen: (s.innerText || '').length,
        innerText: (s.innerText || '').slice(0, 1200),
        cls: (s.className && typeof s.className === 'string' ? s.className.slice(0, 100) : ''),
      };
    });

    return {
      meta, headings, landmarks: landmarks.slice(0, 50), ctas, links: links.slice(0, 300),
      forms, images, bgs, sections,
      colorCounts, fontCounts, fontSizeCounts, radiusCounts, shadowCounts,
      heroCandidates: heroCandidates.slice(0, 10),
      logo,
      heroHeadline: hero ? text(hero) : null,
      firstParagraph: firstP ? text(firstP).slice(0, 600) : null,
      bodyInnerText: (document.body.innerText || '').slice(0, 15000),
    };
  });

  await fs.writeFile(
    path.join(OUT, 'pages', `${SLUG}.json`),
    JSON.stringify({
      _provenance: {
        skill: 'stardust:extract',
        renderedBy: 'playwright',
        fetchedAt: fetchStart.toISOString(),
        waitMs,
        waitMode,
        httpStatus,
        consentMethod,
        url: URL,
      },
      ...data,
    }, null, 2)
  );

  // brand-extraction summary
  const sortDesc = (obj) => Object.entries(obj).sort((a, b) => b[1] - a[1]);
  const palette = sortDesc(data.colorCounts).slice(0, 20);
  const fontsList = sortDesc(data.fontCounts).slice(0, 10);
  const fontSizesList = sortDesc(data.fontSizeCounts).slice(0, 20);
  const radii = sortDesc(data.radiusCounts).slice(0, 10);
  const shadows = sortDesc(data.shadowCounts).slice(0, 5);

  await fs.writeFile(
    path.join(OUT, '_brand-extraction.json'),
    JSON.stringify({
      _provenance: { skill: 'stardust:extract', fetchedAt: fetchStart.toISOString(), source: URL },
      logo: data.logo,
      palette,
      type: { families: fontsList, sizes: fontSizesList, files: fonts },
      motifs: { radii, shadows },
      voice: {
        heroHeadline: data.heroHeadline,
        firstParagraph: data.firstParagraph,
        ctaLabels: data.ctas.filter(c => c.isButton || /^[A-ZÄÖÜ]/.test(c.label)).slice(0, 12).map(c => c.label),
        heroImage: data.heroCandidates[0] || null,
        meta: data.meta,
      },
      heroCandidates: data.heroCandidates,
    }, null, 2)
  );

  await fs.writeFile(
    path.join(OUT, '_crawl-log.json'),
    JSON.stringify({
      _provenance: { skill: 'stardust:extract', fetchedAt: fetchStart.toISOString() },
      discovery: { method: 'single', fetchTechnique: 'headless' },
      consent: { method: consentMethod },
      crawl: { attempted: 1, succeeded: 1, failures: [] },
      pages: [{ slug: SLUG, url: URL, httpStatus, waitMs, waitMode }],
    }, null, 2)
  );

  console.log('extract done', { httpStatus, waitMs, waitMode, consentMethod });
  await browser.close();
};

main().catch(e => { console.error(e); process.exit(1); });
