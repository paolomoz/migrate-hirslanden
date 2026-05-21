// Mobile validation pass at 360x800 — catches nav overflow, font floor, etc.
import { chromium } from 'playwright';
import fs from 'node:fs/promises';
import path from 'node:path';

const PROJECT = '/Users/paolo/stardust/migrate-hirslanden';
const SITE = path.join(PROJECT, 'site');
const CONCURRENCY = 8;

const main = async () => {
  const files = (await fs.readdir(SITE)).filter(f => f.endsWith('.html')).sort();
  // Sample 40 to keep it fast (20 doctors + 20 mixed)
  const sample = [
    files.find(f => f === 'index.html'),
    ...files.filter(f => f.includes('aerzte')).slice(0, 20),
    ...files.filter(f => f.includes('fachgebiete')).slice(0, 5),
    ...files.filter(f => f.includes('krankheitsbilder')).slice(0, 5),
    ...files.filter(f => f.includes('medienmitteilungen')).slice(0, 5),
    ...files.filter(f => f.includes('jobs')).slice(0, 5),
  ].filter(Boolean);
  console.log(`Mobile-validating ${sample.length} files @ 360x800 ...`);
  const browser = await chromium.launch({ headless: true });
  const queue = [...sample];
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
          // Nav font floor
          const navItems = document.querySelectorAll('header nav a:not(.icon-search), header nav button:not(.ds-nav-burger)');
          let minSize = 999, visible = 0;
          navItems.forEach(el => {
            const cs = getComputedStyle(el);
            if (cs.display !== 'none' && cs.visibility !== 'hidden') {
              visible++;
              const fs = parseFloat(cs.fontSize) || 999;
              if (fs < minSize) minSize = fs;
            }
          });
          if (visible > 0 && minSize < 11) issues.push({ code: 'nav-font-floor', minFontSize: minSize });
          return { issues, navMinFontSize: minSize, navVisible: visible };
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
  console.log(`\n${reports.length - issued.length}/${reports.length} clean at 360px`);
  if (issued.length) {
    console.log('Issues:');
    issued.forEach(r => console.log(`  ${r.file}: ${JSON.stringify(r.issues)}`));
  }
  await fs.writeFile(path.join(PROJECT, 'stardust/validation-mobile-report.json'), JSON.stringify(reports, null, 2));
};

main().catch(e => { console.error(e); process.exit(1); });
