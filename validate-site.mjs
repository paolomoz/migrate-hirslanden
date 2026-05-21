// Validate migrated site/*.html pages — sample for speed, full at end.
// Reports horizontal overflow, broken layouts, missing heroes, etc.
import { chromium } from 'playwright';
import fs from 'node:fs/promises';
import path from 'node:path';

const PROJECT = '/Users/paolo/stardust/migrate-hirslanden';
const SITE = path.join(PROJECT, 'site');
const CONCURRENCY = 8;

const auditPage = async (page) => page.evaluate(() => {
  const issues = [];
  const r = document.documentElement;
  if (r.scrollWidth > r.clientWidth + 1) issues.push({ code: 'horizontal-overflow', delta: r.scrollWidth - r.clientWidth });
  const navItems = document.querySelectorAll('header nav a, header nav button');
  let minSize = 999;
  navItems.forEach(el => { const fs = parseFloat(getComputedStyle(el).fontSize) || 999; if (fs < minSize) minSize = fs; });
  const sections = document.querySelectorAll('[data-section]');
  let brokenSec = 0;
  sections.forEach(s => { const rect = s.getBoundingClientRect(); if (rect.width < 50 || rect.height < 10) brokenSec++; });
  if (brokenSec > 0) issues.push({ code: 'broken-section', count: brokenSec });
  const h1Count = document.querySelectorAll('h1').length;
  if (h1Count === 0) issues.push({ code: 'no-h1' });
  if (h1Count > 1) issues.push({ code: 'multiple-h1', count: h1Count });
  // Body content presence (catch empty migrations)
  const bodyText = document.body.innerText.length;
  if (bodyText < 500) issues.push({ code: 'thin-body', length: bodyText });
  const dupedHeadings = (() => {
    const labels = Array.from(document.querySelectorAll('h2, h3')).map(h => h.innerText.trim());
    const counts = labels.reduce((acc, l) => (acc[l] = (acc[l] || 0) + 1, acc), {});
    return Object.entries(counts).filter(([, n]) => n > 3).map(([l]) => l);
  })();
  return { issues, sectionsTotal: sections.length, brokenSec, h1Count, navMinFontSize: minSize, bodyTextLen: bodyText, dupedHeadings };
});

const main = async () => {
  const files = (await fs.readdir(SITE)).filter(f => f.endsWith('.html')).sort();
  console.log(`Validating ${files.length} files with concurrency=${CONCURRENCY} ...`);
  const browser = await chromium.launch({ headless: true });
  const queue = [...files];
  const allReports = [];
  const workers = Array.from({ length: CONCURRENCY }, async () => {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
    const page = await ctx.newPage();
    while (queue.length) {
      const f = queue.shift();
      if (!f) break;
      try {
        await page.goto('file://' + path.join(SITE, f), { waitUntil: 'domcontentloaded', timeout: 8000 });
        const r = await auditPage(page);
        allReports.push({ file: f, ...r });
      } catch (e) {
        allReports.push({ file: f, error: e.message });
      }
    }
    await ctx.close();
  });
  await Promise.all(workers);
  await browser.close();

  // Summarise
  const total = allReports.length;
  const errored = allReports.filter(r => r.error);
  const withIssues = allReports.filter(r => (r.issues || []).length > 0);
  const issueCodes = {};
  for (const r of allReports) {
    for (const i of (r.issues || [])) issueCodes[i.code] = (issueCodes[i.code] || 0) + 1;
  }
  console.log(`\n=== Summary ===`);
  console.log(`Total: ${total}`);
  console.log(`Errored: ${errored.length}`);
  console.log(`Clean: ${total - withIssues.length - errored.length}`);
  console.log(`With issues: ${withIssues.length}`);
  console.log(`\nIssue counts:`);
  Object.entries(issueCodes).sort((a,b)=>b[1]-a[1]).forEach(([k,n]) => console.log(`  ${k.padEnd(28)} ${n}`));
  if (errored.length) {
    console.log('\nFirst 5 errors:');
    errored.slice(0,5).forEach(e => console.log(`  ${e.file}: ${e.error}`));
  }
  await fs.writeFile(path.join(PROJECT, 'stardust/validation-site-report.json'), JSON.stringify(allReports, null, 2));
  console.log(`\nFull report: stardust/validation-site-report.json`);
};

main().catch(e => { console.error(e); process.exit(1); });
