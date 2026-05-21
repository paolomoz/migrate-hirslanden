// Migrate runner: extract content from each inventory URL + render to site/.
import { chromium } from 'playwright';
import fs from 'node:fs/promises';
import path from 'node:path';
import { C_CSS, header, crumb, footer, escapeHtml, HEAD } from './build.mjs';

const PROJECT = '/Users/paolo/stardust/migrate-hirslanden';
const PAGES_DIR = path.join(PROJECT, 'stardust/current/pages');
const OUT_DIR = path.join(PROJECT, 'site');
const CONCURRENCY = 6;

// Lightweight in-page capture (returns just what the templates need)
const capture = async (page) => page.evaluate(() => {
  const text = el => (el?.innerText || '').trim();
  // Filter helpers — drop consent/cookie/datenschutz junk that leaks from OneTrust
  const isJunk = (t) => /diese cookies|werbepartner|profil ihrer interessen|datenschutz-präferenz|einwilligungspräferenzen|einzigartigen identifizierung|browser und internet-gerät|onetrust|cookie-richtlinien|wenn sie diese cookies/i.test(t);
  // Drop OneTrust DOM from the page to keep selectors clean
  document.querySelectorAll('#onetrust-consent-sdk, .ot-sdk-row, #ot-sdk-cookie-policy, [class*="onetrust" i], [id*="onetrust" i]').forEach(el => el.remove());
  const headings = Array.from(document.querySelectorAll('h1, h2, h3, h4')).map(h => ({ level: Number(h.tagName.slice(1)), text: text(h) })).filter(h => h.text && !isJunk(h.text));
  // AEM puts most prose in <div class="text"> wrappers; broaden the selector + dedupe
  const candidates = Array.from(document.querySelectorAll('p, div.text, div.lead-text, div.text-component'))
    .map(el => text(el))
    .filter(t => t.length > 50 && t.length < 1800 && !isJunk(t) && !/^[A-ZÄÖÜ ]{3,}$/.test(t));
  const seen = new Set();
  const bodyParas = candidates.filter(t => { if (seen.has(t.slice(0,80))) return false; seen.add(t.slice(0,80)); return true; }).slice(0, 30);
  const ctas = Array.from(document.querySelectorAll('a, button')).map(el => ({ label: text(el), href: el.getAttribute('href') })).filter(c => c.label && c.label.length < 80);
  const sections = Array.from(document.querySelectorAll('main > section, body section, [class*="section"]')).slice(0, 30).map(s => ({ heading: s.querySelector('h1,h2,h3') ? text(s.querySelector('h1,h2,h3')) : null, innerText: (s.innerText || '').slice(0, 1500), cls: (s.className && typeof s.className === 'string' ? s.className.slice(0, 100) : '') }));
  const images = Array.from(document.querySelectorAll('img')).map(img => ({ src: img.currentSrc || img.src, alt: img.alt, rect: (() => { const r = img.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height }; })() })).filter(i => i.src);
  const heroCandidates = images.filter(i => i.rect.y < 800 && i.rect.w > 400).map(i => ({ kind: 'img', url: i.src, area: i.rect.w * i.rect.h, alt: i.alt })).sort((a,b)=>b.area-a.area).slice(0, 5);
  const meta = { title: document.title, description: document.querySelector('meta[name="description"]')?.content };
  return { meta, headings, bodyParas, ctas, sections, heroCandidates };
});

// ---- Template renderers (consume captured JSON) -----------------------

const renderFachgebiet = (d, url) => {
  const h1 = d.headings.find(h=>h.level===1)?.text || 'Fachgebiet';
  const lead = (d.bodyParas?.[0] || '').slice(0, 360);
  const subHeadings = d.headings.filter(h => h.level === 3 || h.level === 4).filter(h => !/datenschutz|einwilligung|cookie/i.test(h.text)).slice(0, 16).map(h=>h.text);
  const conditions = subHeadings.length ? subHeadings : ['Krankheitsbild A', 'Krankheitsbild B'];
  const heroImg = d.heroCandidates[0]?.url || 'https://mediclinic.scene7.com/is/image/mediclinic/hirslanden-her-onkologie?_ck=2024-10-31T14:14:16.938Z&wid=2900&dpr=off';
  return `${HEAD(d.meta.title, d.meta.description)}
<body data-variant="C" data-template="fachgebiet">
${header({ activeNav: 'fachgebiete' })}
${crumb([{label:'Hirslanden', href:'/de/corporate.html'}, {label:'Fachgebiete', href:'/de/corporate/fachgebiete.html'}, {label: h1}])}
<section class="hero" data-section="hero"><div class="wrap">
  <div class="text"><div class="eyebrow">Fachgebiet</div><h1>${escapeHtml(h1)}</h1>
    <p class="lede">${escapeHtml(lead || 'Multidisziplinäre Spezialmedizin in der gesamten Hirslanden-Gruppe.')}</p>
    <div style="display:flex;gap:12px;flex-wrap:wrap"><a class="btn btn-primary" href="/de/corporate/aerzte.html">Spezialist:in finden</a><a class="btn btn-outline" href="/de/corporate/ueber-uns/kontakt/healthline.html">Healthline anfragen</a></div>
    <div class="kpi-strip"><div class="kpi"><div class="n">12+</div><div class="l">Kliniken</div></div><div class="kpi"><div class="n">100+</div><div class="l">Spezialist:innen</div></div><div class="kpi"><div class="n">A–Z</div><div class="l">Krankheitsbilder</div></div><div class="kpi"><div class="n">24/7</div><div class="l">Healthline</div></div></div>
  </div>
  <div class="image"><img src="${escapeHtml(heroImg)}" alt=""><div class="credit">${escapeHtml(h1)} · Hirslanden</div></div>
</div></section>
<section class="bg-surface" style="padding:0" data-section="tabs"><div class="wrap"><div class="tabs-bar">
  <button class="tab is-active">Krankheitsbilder<span class="sub">A–Z</span></button>
  <button class="tab">Behandlungen<span class="sub">Therapieformen</span></button>
  <button class="tab">Zentren<span class="sub">Standorte</span></button>
  <button class="tab">Forschung<span class="sub">Studien</span></button>
  <button class="tab">Ärzteschaft<span class="sub">Spezialist:innen</span></button>
</div></div></section>
<section class="section" data-section="conditions-list"><div class="wrap">
  <div class="head-row"><div><div class="eyebrow">Krankheitsbilder</div><h2 style="margin-top:10px">Diagnosen A–Z</h2></div><a class="btn-text" href="/de/corporate/krankheitsbilder.html">Alle Krankheitsbilder</a></div>
  <ul class="list-rows">${conditions.map(c => `<li><time>K</time><h4><a href="/de/corporate/krankheitsbilder/${escapeHtml(c.toLowerCase().replace(/[^a-z0-9äöü]+/g,'-').replace(/^-|-$/g,''))}.html">${escapeHtml(c)}</a></h4><span class="tag">${escapeHtml(h1)}</span><a class="go" href="#">→</a></li>`).join('')}</ul>
</div></section>
${footer()}</body></html>`;
};

const renderKrankheitsbild = (d, url) => {
  const h1 = d.headings.find(h=>h.level===1)?.text || 'Krankheitsbild';
  const heroImg = d.heroCandidates[0]?.url || 'https://mediclinic.scene7.com/is/image/mediclinic/hirslanden-her-onkologie?_ck=2024-10-31T14:14:16.938Z&wid=2900&dpr=off';
  const lead = (d.bodyParas?.[0] || '').slice(0, 400);
  const sections = d.headings.filter(h=>h.level===2 && !/datenschutz|einwilligung|cookie/i.test(h.text)).slice(0, 6);
  const bodyParas = (d.bodyParas || []).slice(0, 12);
  return `${HEAD(d.meta.title, d.meta.description)}
<body data-variant="C" data-template="krankheitsbild">
${header({ activeNav: 'fachgebiete' })}
${crumb([{label:'Hirslanden', href:'/de/corporate.html'}, {label:'Krankheitsbilder', href:'/de/corporate/krankheitsbilder.html'}, {label: h1}])}
<section class="hero" data-section="hero"><div class="wrap">
  <div class="text"><div class="eyebrow">Krankheitsbild</div><h1 style="font-size:36px;text-transform:none;letter-spacing:.1px">${escapeHtml(h1)}</h1>
    <p class="lede">${escapeHtml(lead)}</p>
    <div style="display:flex;gap:12px;flex-wrap:wrap"><a class="btn btn-primary" href="/de/corporate/aerzte.html">Spezialist:in finden</a><a class="btn btn-outline" href="/de/corporate/ueber-uns/kontakt/healthline.html">Healthline anrufen</a></div>
    <div class="kpi-strip"><div class="kpi"><div class="n">A–Z</div><div class="l">Krankheitsbilder</div></div><div class="kpi"><div class="n">12+</div><div class="l">Kliniken</div></div><div class="kpi"><div class="n">100+</div><div class="l">Spezialist:innen</div></div><div class="kpi"><div class="n">24/7</div><div class="l">Healthline</div></div></div>
  </div>
  <div class="image"><img src="${escapeHtml(heroImg)}" alt=""><div class="credit">${escapeHtml(h1)} · Hirslanden</div></div>
</div></section>
<section class="bg-surface" style="padding:14px 0" data-section="meta"><div class="wrap"><div class="meta-strip">
  <span class="item">📑 <strong>Geprüft von:</strong> Hirslanden Fachredaktion</span>
  <span class="item">🗓 Aktualisiert: 2026</span>
  <span class="item">⏱ Lesezeit ca. 6 min</span>
  <span class="item" style="margin-left:auto">🖶 <a href="#">Drucken</a></span>
</div></div></section>
<section class="section" data-section="body"><div class="wrap"><div class="two-col">
  <article class="article-body">
    ${sections.map((s, i) => `<h2 id="sec-${i}">${escapeHtml(s.text)}</h2>${bodyParas[i] ? `<p>${escapeHtml(bodyParas[i])}</p>` : ''}${bodyParas[i+sections.length] ? `<p>${escapeHtml(bodyParas[i+sections.length])}</p>` : ''}`).join('')}
    ${bodyParas.slice(sections.length * 2).slice(0, 3).map(p => `<p>${escapeHtml(p)}</p>`).join('')}
  </article>
  <aside><nav class="aside-card"><h4>Auf dieser Seite</h4>
    <ol style="list-style:none;padding:0;margin:0;font-size:14px">${sections.map((s, i) => `<li style="padding:6px 0;border-bottom:1px solid var(--color-border)"><a href="#sec-${i}">${escapeHtml(s.text)}</a></li>`).join('')}</ol>
    <div style="margin-top:18px"><a class="btn btn-primary" href="/de/corporate/aerzte.html" style="width:100%;justify-content:center">Spezialist:in finden</a>
    <div style="margin-top:14px;font-size:var(--fs-13);color:var(--color-muted);text-align:center">Healthline · <strong style="color:var(--color-text)">0848 333 999</strong></div></div>
  </nav></aside>
</div></div></section>
${footer()}</body></html>`;
};

const renderDoctor = (d, url) => {
  const h1 = d.headings.find(h=>h.level===1)?.text || 'Doctor';
  const initials = h1.split(/\s+/).filter(w=>!/^(dr\.|med\.|prof\.|docteur|dr|pd|m)$/i.test(w)).slice(-2).map(w=>w[0]?.toUpperCase()).filter(Boolean).join('');
  const sections = d.headings.filter(h=>h.level===2 && !/datenschutz|einwilligung|cookie/i.test(h.text)).map(h=>h.text);
  const bodyParas = (d.bodyParas || []).slice(0, 8);
  return `${HEAD(d.meta.title, d.meta.description)}
<body data-variant="C" data-template="doctor-profile">
${header({ activeNav: 'aerzte' })}
${crumb([{label:'Hirslanden', href:'/de/corporate.html'}, {label:'Ärzte', href:'/de/corporate/aerzte.html'}, {label: h1}])}
<section class="hero" data-section="hero"><div class="wrap">
  <div class="text"><div class="eyebrow">Ärztin / Arzt</div>
    <h1 style="text-transform:none;letter-spacing:.2px;font-size:34px">${escapeHtml(h1)}</h1>
    <p class="lede">${escapeHtml((bodyParas[0] || '').slice(0, 320) || 'Spezialist:in der Hirslanden-Gruppe.')}</p>
    <div style="display:flex;gap:12px;flex-wrap:wrap"><a class="btn btn-primary" href="#termin">Termin anfragen</a><a class="btn btn-outline" href="tel:+41848333999">Healthline · 0848 333 999</a></div>
    <div class="kpi-strip"><div class="kpi"><div class="n">${sections.length || 4}</div><div class="l">Bereiche</div></div><div class="kpi"><div class="n">DE</div><div class="l">Sprache</div></div><div class="kpi"><div class="n">CH</div><div class="l">Standort</div></div><div class="kpi"><div class="n">FMH</div><div class="l">Facharzt</div></div></div>
  </div>
  <div class="image" style="background:linear-gradient(135deg,#27455C 0%,#0094D4 100%);min-height:380px"><div style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;color:#fff"><div style="text-align:center"><div style="width:130px;height:130px;border-radius:50%;background:rgba(255,255,255,.15);display:flex;align-items:center;justify-content:center;font-size:42px;font-weight:700;margin:0 auto 18px">${escapeHtml(initials || 'MD')}</div><div style="font-size:11px;letter-spacing:2px;text-transform:uppercase;opacity:.8">Portrait · Platzhalter</div></div></div></div>
</div></section>
<section class="bg-surface" style="padding:14px 0" data-section="meta"><div class="wrap"><div class="meta-strip">
  <span class="item">📍 Hirslanden-Klinik</span>
  <span class="item">🗣 DE · FR · EN</span>
  <span class="item">🩺 Alle Versicherungsklassen</span>
  <span class="item" style="margin-left:auto"><a class="btn-text" href="#termin">Termin anfragen</a></span>
</div></div></section>
<section class="section" data-section="body"><div class="wrap"><div class="two-col">
  <div><div class="eyebrow">Vita & Schwerpunkte</div><h2 style="margin-top:10px;text-transform:none;letter-spacing:0">${escapeHtml(h1)}</h2>
    <article class="article-body" style="margin-top:18px">${bodyParas.slice(0, 4).map(p => `<p>${escapeHtml(p)}</p>`).join('')}</article>
    ${sections.length ? `<h3 style="margin-top:32px;text-transform:none;letter-spacing:0">Bereiche</h3><ul class="list-rows" style="margin-top:8px">${sections.slice(0, 6).map(s => `<li><time>★</time><h4>${escapeHtml(s)}</h4><span class="tag">Hirslanden</span><a class="go" href="#">→</a></li>`).join('')}</ul>` : ''}
  </div>
  <aside class="aside-card" id="termin"><h4>Termin anfragen</h4><p>Wir melden uns innerhalb eines Werktags.</p>
    <form><div class="field" style="margin-bottom:10px"><label>Ihr Name</label><input type="text"></div>
    <div class="field" style="margin-bottom:10px"><label>Telefon</label><input type="tel"></div>
    <div class="field" style="margin-bottom:14px"><label>Anliegen</label><textarea></textarea></div>
    <button class="btn btn-primary" type="submit" style="width:100%;justify-content:center">Anfrage senden</button></form>
    <div style="margin-top:18px;padding-top:18px;border-top:1px solid var(--color-border);font-size:var(--fs-13);color:var(--color-muted)"><div style="margin-bottom:6px;color:var(--color-text);font-weight:600">Lieber telefonisch?</div>Healthline: <strong>0848 333 999</strong></div>
  </aside>
</div></div></section>
${footer()}</body></html>`;
};

const renderNewsArticle = (d, url) => {
  const h1 = d.headings.find(h=>h.level===1)?.text || 'News article';
  const bodyParas = (d.bodyParas || []).slice(0, 12);
  const deck = (bodyParas[0] || '').slice(0, 280);
  const subHeads = d.headings.filter(h=>h.level===2 && !/datenschutz|einwilligung|cookie/i.test(h.text));
  return `${HEAD(d.meta.title, d.meta.description)}
<body data-variant="C" data-template="news-article">
${header()}
${crumb([{label:'Hirslanden', href:'/de/corporate.html'}, {label:'Medien & News', href:'/de/corporate/medien-und-news.html'}, {label: h1.length > 60 ? h1.slice(0,60)+'…' : h1}])}
<section class="bg-surface" style="padding:32px 0 24px" data-section="article-hero"><div class="wrap">
  <div class="eyebrow">News</div>
  <h1 style="font-size:36px;text-transform:none;letter-spacing:.1px;line-height:1.15;max-width:880px;margin:14px 0 14px">${escapeHtml(h1)}</h1>
  <p style="font-size:var(--fs-20);color:var(--color-muted);max-width:760px;line-height:1.5;margin:0 0 22px">${escapeHtml(deck)}</p>
  <div class="meta-strip"><span class="item"><strong>Redaktion Hirslanden</strong> · 2026</span><span class="item">⏱ Lesezeit</span><span class="item" style="margin-left:auto"><a class="btn-text" href="#">Drucken</a></span></div>
</div></section>
<section class="section" data-section="body"><div class="wrap"><div class="two-col">
  <article class="article-body">${bodyParas.slice(0, 3).map(p => `<p>${escapeHtml(p)}</p>`).join('')}${subHeads.slice(0, 4).map((s, i) => `<h2>${escapeHtml(s.text)}</h2>${bodyParas[i+3] ? `<p>${escapeHtml(bodyParas[i+3])}</p>` : ''}`).join('')}${bodyParas.slice(7).slice(0, 3).map(p => `<p>${escapeHtml(p)}</p>`).join('')}</article>
  <aside class="aside-card"><h4>Auf einen Blick</h4>
    <dl class="facts" style="grid-template-columns:1fr"><dt>Quelle</dt><dd>Hirslanden Newsroom</dd><dt>Jahr</dt><dd>2026</dd><dt>Thema</dt><dd>${escapeHtml(subHeads[0]?.text || 'News')}</dd></dl>
    <div style="margin-top:18px;padding-top:18px;border-top:1px solid var(--color-border);font-size:var(--fs-13);color:var(--color-muted)"><div style="margin-bottom:6px;color:var(--color-text);font-weight:600">Medienkontakt</div>medien@hirslanden.ch</div>
  </aside>
</div></div></section>
${footer()}</body></html>`;
};

const renderJobsLanding = (d, url) => {
  const h1 = d.headings.find(h=>h.level===1)?.text || 'Jobs & Karriere';
  const lead = (d.bodyParas?.[0] || 'Arbeiten bei Hirslanden — 12 000 Mitarbeitende in 16 Kliniken.').slice(0, 320);
  const subHeads = d.headings.filter(h => h.level === 2 && !/datenschutz|einwilligung|cookie/i.test(h.text));
  return `${HEAD(d.meta.title, d.meta.description)}
<body data-variant="C" data-template="jobs-landing">
${header()}
${crumb([{label:'Hirslanden', href:'/de/corporate.html'}, {label:'Jobs & Karriere', href:'/de/corporate/jobs-und-karriere/karrierepfade.html'}, {label: h1}])}
<section class="hero" data-section="hero"><div class="wrap">
  <div class="text"><div class="eyebrow">Jobs & Karriere</div><h1>${escapeHtml(h1)}</h1>
    <p class="lede">${escapeHtml(lead)}</p>
    <div style="display:flex;gap:12px;flex-wrap:wrap"><a class="btn btn-primary" href="#stellen">Offene Stellen</a><a class="btn btn-outline" href="#bewerbung">Initiativ bewerben</a></div>
    <div class="kpi-strip"><div class="kpi"><div class="n">12 000</div><div class="l">Mitarbeitende</div></div><div class="kpi"><div class="n">16</div><div class="l">Kliniken</div></div><div class="kpi"><div class="n">180+</div><div class="l">Offene Stellen</div></div><div class="kpi"><div class="n">35</div><div class="l">Berufsbilder</div></div></div>
  </div>
  <div class="image"><img src="https://mediclinic.scene7.com/is/image/mediclinic/hirslanden-hingabe-pflege-3?_ck=2025-06-19T15:00&wid=1100" alt=""><div class="credit">Pflege · Hirslanden</div></div>
</div></section>
<section class="section" data-section="content"><div class="wrap">
  <div class="head-row"><div><div class="eyebrow">Mehr erfahren</div><h2 style="margin-top:10px">Inhalte</h2></div></div>
  <ul class="list-rows">${subHeads.slice(0,8).map(s => `<li><time>i</time><h4>${escapeHtml(s.text)}</h4><span class="tag">Karriere</span><a class="go" href="#">→</a></li>`).join('')}</ul>
</div></section>
${footer()}</body></html>`;
};

const TEMPLATE_FNS = {
  'fachgebiet': renderFachgebiet,
  'krankheitsbild': renderKrankheitsbild,
  'doctor': renderDoctor,
  'news-article': renderNewsArticle,
  'jobs-landing': renderJobsLanding,
};

// ---- Concurrent worker pool -------------------------------------------
const main = async () => {
  await fs.mkdir(OUT_DIR, { recursive: true });
  const inventory = JSON.parse(await fs.readFile(path.join(PROJECT, 'stardust/migrate-inventory.json'), 'utf8'));
  console.log(`Migrating ${inventory.length} pages with concurrency=${CONCURRENCY} ...`);

  const browser = await chromium.launch({ headless: true });
  // One context per worker
  const queue = [...inventory];
  const results = { ok: 0, fail: 0, errors: [] };
  const workers = Array.from({ length: CONCURRENCY }, async (_, workerId) => {
    const ctx = await browser.newContext({
      viewport: { width: 1440, height: 900 },
      reducedMotion: 'reduce',
      userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
      locale: 'de-CH',
    });
    const page = await ctx.newPage();
    let consentDismissed = false;
    while (queue.length) {
      const item = queue.shift();
      if (!item) break;
      const t0 = Date.now();
      try {
        const resp = await page.goto(item.url, { waitUntil: 'domcontentloaded', timeout: 25000 });
        if (!resp || resp.status() >= 400) throw new Error('HTTP ' + (resp?.status() || '?'));
        try { await page.waitForLoadState('networkidle', { timeout: 6000 }); } catch {}
        // Dismiss consent once per worker context — cookie persists
        if (!consentDismissed) {
          try {
            const accept = page.locator('button#onetrust-accept-btn-handler, button:has-text("Alle Cookies akzeptieren"), button:has-text("Akzeptieren")').first();
            if (await accept.isVisible({ timeout: 800 }).catch(() => false)) { await accept.click({ timeout: 1500 }).catch(() => {}); await page.waitForTimeout(400); }
          } catch {}
          consentDismissed = true;
        }
        const data = await capture(page);
        const fn = TEMPLATE_FNS[item.template];
        if (!fn) throw new Error('no renderer for ' + item.template);
        const html = fn(data, item.url);
        const outPath = path.join(OUT_DIR, `${item.slug}.html`);
        await fs.writeFile(outPath, html);
        results.ok++;
        if (results.ok % 20 === 0) console.log(`  ... ${results.ok} done`);
      } catch (e) {
        results.fail++;
        results.errors.push({ url: item.url, slug: item.slug, err: e.message });
        if (results.fail % 10 === 0) console.log(`  ... ${results.fail} failures`);
      }
    }
    await ctx.close();
  });
  await Promise.all(workers);
  await browser.close();
  await fs.writeFile(path.join(PROJECT, 'stardust/migrate-log.json'), JSON.stringify(results, null, 2));
  console.log(`\nDone. OK ${results.ok}, fail ${results.fail}. Log: stardust/migrate-log.json`);
};

main().catch(e => { console.error(e); process.exit(1); });
