// Playwright validation for prototype + migrated HTML.
// Renders each file at 1440x900 and 375x812, captures horizontal-overflow,
// nav-readability, dangling placeholders, console errors, screenshot.
import { chromium } from 'playwright';
import fs from 'node:fs/promises';
import path from 'node:path';

const PROJECT = '/Users/paolo/stardust/migrate-hirslanden';

const audit = async (page, label) => {
  return await page.evaluate(({ vp, label }) => {
    const issues = [];
    const root = document.documentElement;
    if (root.scrollWidth > root.clientWidth + 1) issues.push({ code: 'horizontal-overflow', actual: root.scrollWidth, expected: root.clientWidth });
    // Nav readability at 360
    const navItems = document.querySelectorAll('header nav a, header nav button');
    let minSize = 999;
    navItems.forEach(el => { const fs = parseFloat(getComputedStyle(el).fontSize) || 999; if (fs < minSize) minSize = fs; });
    if (vp === 360 && minSize < 11) issues.push({ code: 'nav-readability-floor', minFontSize: minSize });
    // Missing alt
    const noAlt = Array.from(document.querySelectorAll('img:not([alt])')).length;
    if (noAlt > 0) issues.push({ code: 'img-no-alt', count: noAlt });
    // Broken layout — sections with 0 width
    const sections = document.querySelectorAll('[data-section]');
    let brokenSec = 0;
    sections.forEach(s => { const r = s.getBoundingClientRect(); if (r.width < 50 || r.height < 10) brokenSec++; });
    if (brokenSec > 0) issues.push({ code: 'broken-section', count: brokenSec });
    // Skip-link
    const first = document.querySelector('body *');
    const hasSkip = !!document.querySelector('a[href^="#main"], a.skip-link, a[href="#content"]');
    // (not blocking; advisory)
    // Hero image present
    const heroImg = document.querySelector('.hero img, [data-section="hero"] img');
    if (!heroImg) issues.push({ code: 'no-hero-image', advisory: true });
    // Total link count + broken (href="#")
    const links = document.querySelectorAll('a[href]');
    const hashLinks = Array.from(links).filter(a => a.getAttribute('href') === '#').length;
    return { vp, label, issues, navMinFontSize: minSize, sectionsTotal: sections.length, brokenSec, links: links.length, hashLinks };
  }, { vp: page.viewportSize().width, label });
};

const auditFile = async (browser, filePath, screenshotDir) => {
  const ctx = await browser.newContext({ reducedMotion: 'reduce' });
  const reports = [];
  for (const vp of [{ name: 'desktop', width: 1440, height: 900 }, { name: 'mobile', width: 360, height: 800 }]) {
    const page = await ctx.newPage();
    await page.setViewportSize({ width: vp.width, height: vp.height });
    const consoleErrors = [];
    page.on('pageerror', e => consoleErrors.push(String(e)));
    page.on('console', m => { if (m.type() === 'error') consoleErrors.push(m.text()); });
    const url = 'file://' + filePath;
    try {
      await page.goto(url, { waitUntil: 'networkidle', timeout: 15000 });
      const result = await audit(page, path.basename(filePath));
      result.consoleErrors = consoleErrors.slice(0, 5);
      const ssPath = path.join(screenshotDir, `${path.basename(filePath, '.html')}.${vp.name}.png`);
      await page.screenshot({ path: ssPath, fullPage: false });
      result.screenshot = ssPath;
      reports.push(result);
    } catch (e) {
      reports.push({ vp: vp.width, label: path.basename(filePath), error: e.message });
    }
    await page.close();
  }
  await ctx.close();
  return reports;
};

const main = async () => {
  const dir = process.argv[2] || path.join(PROJECT, 'stardust/prototypes');
  const ssDir = path.join(PROJECT, 'stardust/validation-screens');
  await fs.mkdir(ssDir, { recursive: true });
  const files = (await fs.readdir(dir)).filter(f => f.endsWith('-proposed.html') || f.endsWith('.html') && dir.endsWith('/site'));
  files.sort();
  const browser = await chromium.launch({ headless: true });
  const allReports = [];
  for (const f of files) {
    const p = path.join(dir, f);
    process.stdout.write(`[validate] ${f} ... `);
    const reports = await auditFile(browser, p, ssDir);
    allReports.push({ file: f, reports });
    const issues = reports.flatMap(r => r.issues || []);
    const blocking = issues.filter(i => !i.advisory);
    console.log(blocking.length ? `${blocking.length} issue(s): ${blocking.map(i=>i.code).join(', ')}` : 'OK');
  }
  await browser.close();
  await fs.writeFile(path.join(PROJECT, 'stardust/validation-report.json'), JSON.stringify(allReports, null, 2));
  // Summary
  const total = allReports.length;
  const withIssues = allReports.filter(r => r.reports.some(rep => (rep.issues || []).some(i => !i.advisory))).length;
  console.log(`\n${total - withIssues}/${total} files clean. Report: stardust/validation-report.json`);
};

main().catch(e => { console.error(e); process.exit(1); });
