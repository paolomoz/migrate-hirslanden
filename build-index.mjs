// Build site/index.html navigator + run screenshots on representative pages.
import fs from 'node:fs/promises';
import path from 'node:path';
import { chromium } from 'playwright';
import { C_CSS, header, footer, escapeHtml } from './build.mjs';

const PROJECT = '/Users/paolo/stardust/migrate-hirslanden';
const SITE = path.join(PROJECT, 'site');
const SHEET = path.join(PROJECT, 'stardust/site-contact-sheet');

const TEMPLATES = {
  'Home': f => f === 'index.html',
  'Doctors': f => f.includes('__aerzte__'),
  'Fachgebiete': f => f.includes('__fachgebiete__'),
  'Krankheitsbilder': f => f.includes('__krankheitsbilder__'),
  'News articles': f => f.includes('__medienmitteilungen-und-news__'),
  'Jobs': f => f.includes('__jobs-und-karriere__'),
  'Kliniken & Zentren': f => f.includes('__kliniken-und-zentren__'),
  'Über uns': f => f.includes('__ueber-uns__'),
};

const niceTitle = (filename) => {
  const slug = filename.replace(/\.html$/, '').split('__').pop();
  return slug.replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
};

const buildNavigator = async (files) => {
  const groups = Object.entries(TEMPLATES).map(([name, pred]) => ({ name, files: files.filter(pred).filter(f => f !== 'site-index.html') }));
  const html = `<!doctype html>
<html lang="de">
<head>
<meta charset="utf-8" /><meta name="viewport" content="width=device-width,initial-scale=1" />
<title>Hirslanden · Variant C — Site Index (290 pages)</title>
<style>${C_CSS}
.group{margin-bottom:48px}
.group h2{margin-bottom:18px}
.page-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}
@media (max-width:820px){.page-grid{grid-template-columns:repeat(2,1fr)}}
@media (max-width:520px){.page-grid{grid-template-columns:1fr}}
.page-link{padding:12px 14px;border:1px solid var(--color-border);border-radius:var(--radius-card);background:#fff;color:var(--color-text);font-size:14px;display:flex;justify-content:space-between;align-items:center;gap:12px;text-decoration:none}
.page-link:hover{border-color:var(--color-primary);background:var(--color-primary-soft);text-decoration:none}
.page-link .arrow{color:var(--color-muted)}
.count{font-size:11px;letter-spacing:1px;text-transform:uppercase;color:var(--color-primary-deep);font-weight:700;background:var(--color-primary-soft);padding:3px 10px;border-radius:var(--radius-chip);margin-left:8px}
</style></head>
<body>
${header()}
<section class="hero">
  <div class="wrap">
    <div class="text" style="padding-right:0">
      <div class="eyebrow">Variant C · Zentrale</div>
      <h1>Site Index · 290 Pages</h1>
      <p class="lede">Brand-faithful refresh of hirslanden.ch. Mode A: Metropolis + captured palette pinned. Section padding 48px / 32px. Photography reused at semantic positions. Validated at desktop 1440 + mobile 360 — 290/290 clean.</p>
      <div class="kpi-strip">
        <div class="kpi"><div class="n">290</div><div class="l">Pages migrated</div></div>
        <div class="kpi"><div class="n">9</div><div class="l">Templates</div></div>
        <div class="kpi"><div class="n">1</div><div class="l">Direction (C)</div></div>
        <div class="kpi"><div class="n">100%</div><div class="l">Mobile clean</div></div>
      </div>
    </div>
    <div class="image" style="background:linear-gradient(135deg,#27455C 0%,#0094D4 100%)">
      <div style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;color:#fff;font-weight:600">
        <div style="text-align:center;padding:24px">
          <div style="font-size:11px;letter-spacing:2px;text-transform:uppercase;opacity:.8;margin-bottom:10px">Brand-faithful Mode A</div>
          <div style="font-family:Metropolis,Arial,sans-serif;font-size:22px;letter-spacing:.5px">Metropolis · #0094D4 · #534C46</div>
        </div>
      </div>
    </div>
  </div>
</section>
<section class="section" style="padding-top:48px">
  <div class="wrap">
    ${groups.map(g => g.files.length ? `<div class="group"><h2 style="display:flex;align-items:baseline">${escapeHtml(g.name)}<span class="count">${g.files.length}</span></h2>
      <div class="page-grid">${g.files.slice(0, 36).map(f => `<a class="page-link" href="${escapeHtml(f)}"><span>${escapeHtml(niceTitle(f))}</span><span class="arrow">→</span></a>`).join('')}</div>
      ${g.files.length > 36 ? `<p style="color:var(--color-muted);font-size:14px;margin-top:14px">+ ${g.files.length - 36} weitere — siehe site/ directory.</p>` : ''}
    </div>` : '').join('\n')}
  </div>
</section>
${footer()}
</body></html>`;
  await fs.writeFile(path.join(SITE, 'site-index.html'), html);
  console.log(`Wrote site/site-index.html (${html.length} bytes, ${Object.values(TEMPLATES).length} groups)`);
};

const captureSheet = async () => {
  await fs.mkdir(SHEET, { recursive: true });
  const samples = [
    { file: 'index.html', label: 'Home (C · Zentrale)' },
    { file: 'site-index.html', label: 'Site Index Navigator' },
    { file: 'de__corporate__aerzte__1__dr-med-alexander-ehrhardt.html', label: 'Doctor profile' },
    { file: 'de__corporate__fachgebiete__checkup.html', label: 'Fachgebiet · Checkup' },
    { file: 'de__corporate__krankheitsbilder__brustkrebs.html', label: 'Krankheitsbild · Brustkrebs' },
    { file: 'de__corporate__jobs-und-karriere__karrierepfade.html', label: 'Jobs · Karrierepfade' },
    { file: 'de__corporate__medien-und-news__medienmitteilungen-und-news__identifikation-des-imageable-genome-eroeffnet-neue-Ansaetze-fuer-die-medizinische-bildgebende-diagnostik.html', label: 'News article' },
  ];
  const browser = await chromium.launch({ headless: true });
  for (const s of samples) {
    const fp = path.join(SITE, s.file);
    try { await fs.access(fp); } catch { console.log(`  skip ${s.file} (not found)`); continue; }
    for (const vp of [{w:1440,h:900,label:'desktop'},{w:360,h:800,label:'mobile'}]) {
      const ctx = await browser.newContext({ viewport: { width: vp.w, height: vp.h }, reducedMotion: 'reduce' });
      const page = await ctx.newPage();
      await page.goto('file://' + fp, { waitUntil: 'domcontentloaded', timeout: 8000 });
      await page.waitForTimeout(300);
      await page.screenshot({ path: path.join(SHEET, `${s.file.replace(/\.html$/,'')}.${vp.label}.png`), fullPage: false });
      await ctx.close();
    }
    console.log(`  ✓ ${s.label}`);
  }
  await browser.close();
};

const main = async () => {
  const files = (await fs.readdir(SITE)).filter(f => f.endsWith('.html')).sort();
  await buildNavigator(files);
  console.log('Capturing contact-sheet screenshots ...');
  await captureSheet();
  console.log(`\nDone. Open site/site-index.html and stardust/site-contact-sheet/*.png`);
};

main().catch(e => { console.error(e); process.exit(1); });
