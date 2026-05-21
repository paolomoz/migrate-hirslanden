// Plan migration inventory: pick 300 URLs across templates.
import fs from 'node:fs/promises';

const fetchText = async (url) => {
  const r = await fetch(url, { headers: { 'user-agent': 'Mozilla/5.0' } });
  if (!r.ok) throw new Error(`${url} ${r.status}`);
  return r.text();
};
const extractLocs = (xml) => Array.from(xml.matchAll(/<loc>([^<]+)<\/loc>/g)).map(m => m[1]);

const main = async () => {
  // Doctors — 2984 available; pick 150 spread across the index
  const docs = extractLocs(await fetchText('https://www.hirslanden.ch/de/corporate.sitemap-doctors.xml'))
    .filter(u => /\/aerzte\/.+\/(dr-med-|docteur-|dr-|prof-dr-|pd-dr-)/.test(u));
  const docsPicked = [];
  const step = Math.floor(docs.length / 150);
  for (let i = 0; i < 150 && i * step < docs.length; i++) docsPicked.push(docs[i * step]);

  // Corporate sitemap — has fachgebiete, krankheitsbilder, news, jobs, ueber-uns
  const corp = extractLocs(await fetchText('https://www.hirslanden.ch/de/corporate.sitemap.xml'));

  const fach = corp.filter(u => /\/fachgebiete\/[^/]+\.html/.test(u)).slice(0, 50);
  const krank = corp.filter(u => /\/krankheitsbilder\/[^/]+\.html/.test(u)).slice(0, 50);
  const news = corp.filter(u => /\/medienmitteilungen-und-news\/[^/]+\.html/.test(u)).slice(0, 25);
  const jobs = corp.filter(u => /\/jobs-und-karriere\/[^/]+\.html/.test(u) && !u.includes('aus-und-weiterbildung/angebote-berufliche-bildung/')).slice(0, 15);
  const klin = corp.filter(u => /\/kliniken-und-zentren\/[^/]+\.html/.test(u)).slice(0, 5);
  const ueber = corp.filter(u => /\/ueber-uns\/[^/]+\.html/.test(u) && !/konzernleitung\//.test(u) && !/kontakt\//.test(u)).slice(0, 5);

  const inventory = [
    ...docsPicked.map(u => ({ url: u, template: 'doctor', slug: slugify(u) })),
    ...fach.map(u => ({ url: u, template: 'fachgebiet', slug: slugify(u) })),
    ...krank.map(u => ({ url: u, template: 'krankheitsbild', slug: slugify(u) })),
    ...news.map(u => ({ url: u, template: 'news-article', slug: slugify(u) })),
    ...jobs.map(u => ({ url: u, template: 'jobs-landing', slug: slugify(u) })),
    ...klin.map(u => ({ url: u, template: 'fachgebiet', slug: slugify(u) })),
    ...ueber.map(u => ({ url: u, template: 'fachgebiet', slug: slugify(u) })),
  ];

  console.log('Inventory:');
  console.log(`  doctors:           ${docsPicked.length}`);
  console.log(`  fachgebiete:       ${fach.length}`);
  console.log(`  krankheitsbilder:  ${krank.length}`);
  console.log(`  news articles:     ${news.length}`);
  console.log(`  jobs landings:     ${jobs.length}`);
  console.log(`  kliniken-zentren:  ${klin.length}`);
  console.log(`  ueber-uns:         ${ueber.length}`);
  console.log(`  TOTAL:             ${inventory.length}`);

  await fs.writeFile('/Users/paolo/stardust/migrate-hirslanden/stardust/migrate-inventory.json', JSON.stringify(inventory, null, 2));
  console.log('\nWrote stardust/migrate-inventory.json');
};

function slugify(url) {
  // Convert URL to filesystem-safe slug — preserve trailing path for uniqueness
  return new URL(url).pathname.replace(/^\//, '').replace(/\.html$/, '').replace(/\//g, '__');
}

main().catch(e => { console.error(e); process.exit(1); });
