// Full 290-page mobile validation at 360x800.
import { chromium } from 'playwright';
import fs from 'node:fs/promises';
import path from 'node:path';

const PROJECT = '/Users/paolo/stardust/migrate-hirslanden';
const SITE = path.join(PROJECT, 'site');
const CONCURRENCY = 10;

const main = async () => {
  const files = (await fs.readdir(SITE)).filter(f => f.endsWith('.html')).sort();
  console.log(`Mobile-validating ALL ${files.length} files @ 360x800 with concurrency=${CONCURRENCY} ...`);
  const browser = await chromium.launch({ headless: true });
  const queue = [...files];
  const reports = [];
  const workers = Array.from({ length: CONCURRENCY }, async () => {
    const ctx = await browser.newContext({ viewport: { width: 360, height: 800 }, reducedMotion: 'reduce' });
    const page = await ctx.newPage();
    while (queue.length) {
      const f = queue.shift();
      if (!f) break;
      try {
        await page.goto('file://' + path.join(SITE, f), { waitUntil: 'domcontentloaded', timeout: 8000 });
        const r = await page.evaluate(() => {
          const issues = [];
          const root = document.documentElement;
          if (root.scrollWidth > root.clientWidth + 1) issues.push({ code: 'horizontal-overflow', delta: root.scrollWidth - root.clientWidth });
          const navItems = document.querySelectorAll('header nav a:not(.icon-search), header nav button:not(.ds-nav-burger)');
          let minSize = 999, visible = 0;
          navItems.forEach(el => { const cs = getComputedStyle(el); if (cs.display !== 'none') { visible++; const fs = parseFloat(cs.fontSize) || 999; if (fs < minSize) minSize = fs; } });
          if (visible > 0 && minSize < 11) issues.push({ code: 'nav-font-floor', minFontSize: minSize });
          return { issues };
        });
        reports.push({ file: f, ...r });
      } catch (e) {
        reports.push({ file: f, error: e.message });
      }
    }
    await ctx.close();
  });
  await Promise.all(workers);
  await browser.close();
  const issued = reports.filter(r => (r.issues || []).length);
  const errored = reports.filter(r => r.error);
  console.log(`\n${reports.length - issued.length - errored.length}/${reports.length} clean at 360px`);
  if (errored.length) console.log(`${errored.length} errored`);
  if (issued.length) {
    const codes = {};
    issued.forEach(r => r.issues.forEach(i => codes[i.code] = (codes[i.code] || 0) + 1));
    console.log('Issue codes:'); Object.entries(codes).forEach(([k,n]) => console.log(`  ${k}: ${n}`));
    console.log('First 10 with issues:');
    issued.slice(0, 10).forEach(r => console.log(`  ${r.file}: ${JSON.stringify(r.issues)}`));
  }
  await fs.writeFile(path.join(PROJECT, 'stardust/validation-mobile-all-report.json'), JSON.stringify(reports, null, 2));
};

main().catch(e => { console.error(e); process.exit(1); });
