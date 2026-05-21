// Hirslanden · Variant C — proposal/migration builder
// Renders self-contained HTML per page from the shared C system + captured JSON.
import fs from 'node:fs/promises';
import path from 'node:path';

const PROJECT = '/Users/paolo/stardust/migrate-hirslanden';
const PAGES_DIR = path.join(PROJECT, 'stardust/current/pages');
const OUT_PROTO = path.join(PROJECT, 'stardust/prototypes');
const OUT_MIGRATED = path.join(PROJECT, 'site');

// ---- Shared C CSS (the design system) ---------------------------------
const C_CSS = `:root{
--color-bg:#FFFFFF;--color-surface:#F7F6F5;--color-surface-2:#EFEDEA;
--color-text:#534C46;--color-muted:#72665B;--color-primary:#0094D4;
--color-primary-soft:#E5F2F8;--color-primary-deep:#006FA0;
--color-secondary:#27455C;--color-accent:#F43A11;--color-border:#E5E1DC;
--font-sans:"Metropolis","Helvetica Neue",Arial,sans-serif;
--radius-btn:999px;--radius-card:8px;--radius-input:6px;--radius-chip:18px;
--shadow-card:0 6px 24px -8px rgba(83,76,70,.18);
--section-pad:48px;--section-pad-sm:32px;--grid-gap:20px;
--fs-12:12px;--fs-13:13px;--fs-16:16px;--fs-20:20px;--fs-26:26px;--fs-33:33px;--fs-41:41px;}
*{box-sizing:border-box}html{hanging-punctuation:first}html,body{margin:0;padding:0}
body{font-family:var(--font-sans);color:var(--color-text);background:var(--color-bg);font-size:var(--fs-16);line-height:1.55;-webkit-font-smoothing:antialiased;overflow-wrap:break-word;word-break:normal}
.hero .wrap>*,.audience .wrap>*,.two-col>*,.kpi-strip>*,.svc-grid>*,.list-rows li,.finder-grid>*{min-width:0}
a{color:var(--color-primary-deep);text-decoration:none}a:hover{text-decoration:underline}
img{max-width:100%;display:block}button{font-family:inherit;cursor:pointer}
h1,h2,h3,h4,h5{font-family:var(--font-sans);color:var(--color-text);margin:0;font-weight:600;text-wrap:balance}
h1{font-size:var(--fs-41);line-height:1.05;letter-spacing:.4px;text-transform:uppercase}
h2{font-size:var(--fs-26);line-height:1.15;letter-spacing:.3px;text-transform:uppercase}
h3{font-size:var(--fs-20);line-height:1.25}h4{font-size:var(--fs-16);line-height:1.35}
p{text-wrap:pretty}
.eyebrow{font-size:var(--fs-13);letter-spacing:1.4px;text-transform:uppercase;color:var(--color-primary-deep);font-weight:700}
.wrap{max-width:1280px;margin:0 auto;padding:0 24px}
.section{padding:var(--section-pad) 0}
@media (max-width:720px){.section{padding:var(--section-pad-sm) 0}h1{font-size:28px}h2{font-size:22px}}
.btn{display:inline-flex;align-items:center;gap:8px;padding:12px 22px;border-radius:var(--radius-btn);font-weight:600;font-size:var(--fs-13);letter-spacing:.6px;text-transform:uppercase;border:1.5px solid transparent;font-family:inherit;transition:background .15s,border-color .15s}
.btn-primary{background:var(--color-primary);color:#fff;border-color:var(--color-primary)}
.btn-primary:hover{background:var(--color-primary-deep);border-color:var(--color-primary-deep);text-decoration:none}
.btn-outline{background:#fff;color:var(--color-primary-deep);border-color:var(--color-primary)}
.btn-outline:hover{background:var(--color-primary-soft);text-decoration:none}
.btn-ghost{background:transparent;color:#fff;border-color:rgba(255,255,255,.6)}
.btn-ghost:hover{background:rgba(255,255,255,.12);text-decoration:none}
.btn-sm{padding:9px 16px;font-size:var(--fs-12)}
.btn-text{color:var(--color-primary-deep);font-weight:600;font-size:var(--fs-13);letter-spacing:.6px;text-transform:uppercase}
.btn-text::after{content:" →"}
.header{position:sticky;top:0;background:#fff;z-index:50;border-bottom:1px solid var(--color-border)}
.utility{background:var(--color-surface);font-size:var(--fs-13)}
.utility .wrap{display:flex;justify-content:flex-end;align-items:center;gap:20px;padding:8px 24px;color:var(--color-muted)}
.utility a{color:var(--color-muted);font-size:var(--fs-13)}.utility .lang{color:var(--color-text);font-weight:600}
.nav{padding:14px 0}.nav .wrap{display:flex;align-items:center;gap:40px}
.logo{height:38px;display:block;flex:none}.logo img{height:100%;display:block}
.nav ul{list-style:none;padding:0;margin:0;display:flex;gap:32px;flex:1}
.nav li a{color:var(--color-text);font-weight:600;font-size:15px;letter-spacing:.3px}
.nav li a:hover{color:var(--color-primary-deep)}
.icon-search{width:36px;height:36px;display:inline-flex;align-items:center;justify-content:center;border-radius:50%;border:1.5px solid var(--color-border);color:var(--color-text)}
.ds-nav-burger{display:none}
@media (max-width:820px){.nav .wrap{flex-wrap:wrap;gap:16px}.nav ul{order:3;width:100%;gap:18px;font-size:14px;display:none}.nav ul.is-open{display:flex;flex-direction:column}.ds-nav-burger{display:inline-flex;margin-left:auto;width:38px;height:38px;align-items:center;justify-content:center;border-radius:50%;border:1.5px solid var(--color-border);background:#fff}}
.crumb{padding:14px 0;border-bottom:1px solid var(--color-border);background:#fff;font-size:var(--fs-13);color:var(--color-muted)}
.crumb .wrap{display:flex;gap:8px;align-items:center;flex-wrap:wrap}
.crumb a{color:var(--color-muted)}.crumb a:hover{color:var(--color-primary-deep)}
.crumb .sep{opacity:.5}.crumb .here{color:var(--color-text);font-weight:600}
.hero{background:var(--color-surface);padding:0}.hero .wrap{display:grid;grid-template-columns:1.05fr .95fr;gap:0;min-height:420px}
@media (max-width:820px){.hero .wrap{grid-template-columns:1fr;min-height:0}}
.hero .text{padding:48px 32px 48px 0;display:flex;flex-direction:column;justify-content:center}
@media (max-width:820px){.hero .text{padding:32px 0 24px}}
.hero h1{max-width:600px;color:var(--color-text);margin-top:14px}
.hero .lede{font-size:17px;color:var(--color-muted);margin:18px 0 28px;max-width:520px;text-wrap:pretty}
.kpi-strip{display:grid;grid-template-columns:repeat(4,1fr);gap:16px;border-top:1.5px solid var(--color-border);padding-top:24px;margin-top:8px;max-width:560px}
@media (max-width:520px){.kpi-strip{grid-template-columns:repeat(2,1fr)}}
.kpi .n{font-size:var(--fs-26);font-weight:700;color:var(--color-primary-deep);line-height:1;letter-spacing:.3px;font-variant-numeric:tabular-nums}
.kpi .l{font-size:11px;letter-spacing:1.2px;text-transform:uppercase;color:var(--color-muted);font-weight:600;margin-top:6px}
.hero .image{position:relative;overflow:hidden}.hero .image img{width:100%;height:100%;object-fit:cover;object-position:center 30%}
.hero .image::after{content:"";position:absolute;inset:0;background:linear-gradient(110deg,rgba(83,76,70,.55) 0%,rgba(83,76,70,.15) 55%,transparent 100%)}
.hero .image .credit{position:absolute;bottom:14px;left:16px;color:#fff;font-size:11px;letter-spacing:1px;text-transform:uppercase;z-index:2}
@media (max-width:820px){.hero .image{aspect-ratio:16/9;min-height:0!important;height:auto;width:100%;border-radius:var(--radius-card)}}
.hero .image,.hero .image>div{max-width:100%}
.meta-strip{display:flex;gap:24px;align-items:center;flex-wrap:wrap;font-size:var(--fs-13);color:var(--color-muted);padding:14px 0;border-top:1px solid var(--color-border);border-bottom:1px solid var(--color-border)}
.meta-strip .item{display:inline-flex;gap:8px;align-items:center}
.meta-strip .item strong{color:var(--color-text);font-weight:600}
.tabs-bar{display:flex;gap:0;overflow-x:auto;border-bottom:1px solid var(--color-border);background:#fff}
.tab{flex:1;min-width:160px;padding:16px 20px;background:none;border:none;border-bottom:3px solid transparent;font-family:inherit;font-size:14px;font-weight:600;color:var(--color-muted);letter-spacing:.5px;text-transform:uppercase;text-align:left;cursor:pointer;display:flex;flex-direction:column;gap:4px}
.tab:hover{color:var(--color-text)}
.tab.is-active{color:var(--color-primary-deep);border-bottom-color:var(--color-primary);background:var(--color-primary-soft)}
.tab .sub{font-size:11px;font-weight:500;letter-spacing:.6px;text-transform:none;color:var(--color-muted)}
.tab.is-active .sub{color:var(--color-primary-deep);opacity:.85}
.list-rows{list-style:none;padding:0;margin:0;border-top:1px solid var(--color-border)}
.list-rows li{display:grid;grid-template-columns:120px 1fr 140px auto;gap:24px;align-items:center;padding:18px 0;border-bottom:1px solid var(--color-border)}
@media (max-width:820px){.list-rows li{grid-template-columns:1fr;gap:6px}.list-rows .tag{display:none}}
.list-rows time{font-size:var(--fs-13);letter-spacing:.8px;text-transform:uppercase;color:var(--color-muted);font-weight:600;font-variant-numeric:tabular-nums}
.list-rows h4{font-size:17px;margin:0;line-height:1.3;color:var(--color-text)}
.list-rows h4 a{color:inherit}.list-rows .tag{font-size:11px;letter-spacing:1.2px;text-transform:uppercase;color:var(--color-primary-deep);font-weight:700}
.list-rows a.go{font-size:18px;color:var(--color-muted)}.list-rows a.go:hover{color:var(--color-primary-deep)}
.svc-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:var(--grid-gap)}
@media (max-width:980px){.svc-grid{grid-template-columns:repeat(2,1fr)}}@media (max-width:520px){.svc-grid{grid-template-columns:1fr}}
.svc{background:#fff;border-radius:var(--radius-card);overflow:hidden;display:flex;flex-direction:column;border:1px solid var(--color-border)}
.svc .img{aspect-ratio:5/3;background:#eee;overflow:hidden}.svc .img img{width:100%;height:100%;object-fit:cover}
.svc .body{padding:16px 18px 18px}
.svc .kicker{font-size:11px;letter-spacing:1.4px;text-transform:uppercase;color:var(--color-primary-deep);font-weight:700;margin-bottom:6px}
.svc h3{font-size:16px;margin:0 0 6px;line-height:1.3}.svc h3 a{color:inherit}
.svc p{font-size:var(--fs-13);color:var(--color-muted);margin:0 0 12px}
.svc a.more{font-size:var(--fs-12);letter-spacing:.6px;text-transform:uppercase;font-weight:600;color:var(--color-primary-deep)}
.person-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:var(--grid-gap)}
@media (max-width:980px){.person-grid{grid-template-columns:repeat(2,1fr)}}@media (max-width:520px){.person-grid{grid-template-columns:1fr}}
.person{background:#fff;border:1px solid var(--color-border);border-radius:var(--radius-card);padding:18px;display:flex;flex-direction:column;align-items:flex-start;gap:10px}
.person .avatar{width:64px;height:64px;border-radius:50%;background:linear-gradient(135deg,#27455C 0%,#0094D4 100%);color:#fff;display:flex;align-items:center;justify-content:center;font-weight:700;font-size:18px;letter-spacing:.3px;overflow:hidden}
.person h4{font-size:15px;margin:0;line-height:1.25}
.person .role{font-size:var(--fs-13);color:var(--color-muted)}
.person .chip{font-size:11px;letter-spacing:1px;text-transform:uppercase;color:var(--color-primary-deep);background:var(--color-primary-soft);padding:4px 10px;border-radius:var(--radius-chip);font-weight:700}
.chip-row{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:18px}
.chip{display:inline-flex;align-items:center;gap:6px;padding:6px 12px;border-radius:var(--radius-chip);background:#fff;color:var(--color-primary-deep);font-size:var(--fs-12);font-weight:600;border:1px solid var(--color-border)}
.chip:hover{border-color:var(--color-primary);text-decoration:none}
.finder-card{background:#fff;color:var(--color-text);border-radius:var(--radius-card);padding:22px;border:1px solid var(--color-border)}
.finder-tabs{display:flex;gap:4px;margin-bottom:16px;border-bottom:1px solid var(--color-border);flex-wrap:wrap}
.finder-tab{padding:10px 16px;font-weight:600;font-size:var(--fs-13);letter-spacing:.6px;text-transform:uppercase;color:var(--color-muted);cursor:pointer;border:none;border-bottom:2px solid transparent;margin-bottom:-1px;background:none;font-family:inherit}
.finder-tab.is-active{color:var(--color-primary-deep);border-bottom-color:var(--color-primary)}
.finder-grid{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-bottom:14px}
@media (max-width:560px){.finder-grid{grid-template-columns:1fr}}
.field label{font-size:11px;font-weight:600;color:var(--color-muted);text-transform:uppercase;letter-spacing:.8px;display:block;margin-bottom:6px}
.field input,.field select,.field textarea{width:100%;padding:11px 14px;font-size:15px;border:1.5px solid var(--color-border);border-radius:var(--radius-input);background:#fff;color:var(--color-text);font-family:inherit}
.field input:focus,.field select:focus,.field textarea:focus{outline:none;border-color:var(--color-primary)}
.field textarea{resize:vertical;min-height:96px}
.two-col{display:grid;grid-template-columns:1fr 320px;gap:48px;align-items:start}
@media (max-width:980px){.two-col{grid-template-columns:1fr}}
.aside-card{background:var(--color-surface);border-radius:var(--radius-card);padding:24px;border:1px solid var(--color-border);position:sticky;top:96px}
.aside-card h4{font-size:15px;text-transform:uppercase;letter-spacing:.8px;margin-bottom:14px}
.aside-card p{font-size:14px;color:var(--color-muted);margin:0 0 14px}
.article-body{max-width:720px;font-size:18px;line-height:1.7}
.article-body p{margin:0 0 1.25em}
.article-body h2{font-size:var(--fs-26);text-transform:none;letter-spacing:0;margin:1.5em 0 .6em}
.article-body h3{font-size:var(--fs-20);margin:1.4em 0 .4em;text-transform:none;letter-spacing:0}
.article-body ul,.article-body ol{padding-left:20px;margin:0 0 1.25em}
.article-body li{margin-bottom:.4em}
.article-body blockquote{border-left:3px solid var(--color-primary);padding:6px 0 6px 18px;margin:1.25em 0;font-size:var(--fs-20);color:var(--color-text);line-height:1.4;font-weight:500}
.article-body figure{margin:1.5em 0}.article-body figure img{border-radius:var(--radius-card)}
.article-body figcaption{font-size:var(--fs-13);color:var(--color-muted);margin-top:6px}
.facts{display:grid;grid-template-columns:160px 1fr;gap:8px 24px;font-size:14px}
.facts dt{color:var(--color-muted);font-weight:600;text-transform:uppercase;font-size:var(--fs-12);letter-spacing:.8px;padding:8px 0;border-bottom:1px solid var(--color-border)}
.facts dd{margin:0;padding:8px 0;border-bottom:1px solid var(--color-border)}
.head-row{display:flex;justify-content:space-between;align-items:baseline;margin-bottom:20px;flex-wrap:wrap;gap:12px}
.bg-surface{background:var(--color-surface)}.bg-secondary{background:var(--color-secondary);color:#fff}
.bg-secondary h2{color:#fff}.bg-secondary p{color:rgba(255,255,255,.85)}
footer{background:#1f1c19;color:rgba(255,255,255,.78);padding:56px 0 28px;font-size:14px}
footer .grid{display:grid;grid-template-columns:1.4fr repeat(4,1fr);gap:32px}
@media (max-width:820px){footer .grid{grid-template-columns:repeat(2,1fr)}}
footer h5{font-size:var(--fs-13);text-transform:uppercase;letter-spacing:1.2px;color:#fff;font-weight:600;margin:0 0 14px}
footer ul{list-style:none;padding:0;margin:0;display:flex;flex-direction:column;gap:8px}
footer a{color:rgba(255,255,255,.78);font-size:14px}footer a:hover{color:#fff}
.f-brand .logo-w img{filter:brightness(0) invert(1);height:34px;margin-bottom:16px}
.f-brand p{font-size:var(--fs-13);color:rgba(255,255,255,.6);max-width:280px;margin:0 0 12px}
.f-brand .phone{color:#fff;font-weight:600;font-size:15px;letter-spacing:.3px}
.f-bottom{margin-top:40px;padding-top:24px;border-top:1px solid rgba(255,255,255,.12);display:flex;justify-content:space-between;font-size:var(--fs-12);color:rgba(255,255,255,.5);flex-wrap:wrap;gap:12px}
@media (prefers-reduced-motion: reduce){*{transition:none!important;animation:none!important}}`;

// ---- Shared chrome (header / breadcrumb / footer) ---------------------
const escapeHtml = (s) => String(s ?? '').replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const LOGO = 'https://www.hirslanden.ch/content/dam/corporate/logos/hirslanden/hirslanden-logo.png';

const header = ({ activeNav = '' } = {}) => `<header class="header" data-section="header">
  <div class="utility"><div class="wrap">
    <a href="/de/corporate/jobs-und-karriere/karrierepfade.html">Jobs</a>
    <a href="/de/corporate/ueber-uns/kontakt.html">Kontakt</a>
    <a href="/de/corporate/medien-und-news.html">Medien</a>
    <a href="#" class="lang">DE</a><a href="/fr/corporate.html">FR</a><a href="/en/corporate.html">EN</a>
  </div></div>
  <nav class="nav" aria-label="Hauptnavigation"><div class="wrap">
    <a href="/de/corporate.html" class="logo" aria-label="Hirslanden Startseite"><img src="${LOGO}" alt="Hirslanden"></a>
    <ul id="ds-nav-list">
      <li><a href="/de/corporate/ueber-uns/kontakt/healthline.html"${activeNav==='healthline'?' aria-current="page"':''}>Healthline</a></li>
      <li><a href="/de/corporate/kliniken-und-zentren/kliniken.html"${activeNav==='kliniken'?' aria-current="page"':''}>Kliniken</a></li>
      <li><a href="/de/corporate/aerzte.html"${activeNav==='aerzte'?' aria-current="page"':''}>Ärzte</a></li>
      <li><a href="/de/corporate/fachgebiete.html"${activeNav==='fachgebiete'?' aria-current="page"':''}>Fachgebiete</a></li>
    </ul>
    <a href="/de/corporate/search.html" class="icon-search" aria-label="Suche">⌕</a>
    <button class="ds-nav-burger" aria-label="Menü" aria-controls="ds-nav-list" aria-expanded="false" onclick="var l=document.getElementById('ds-nav-list');var o=l.classList.toggle('is-open');this.setAttribute('aria-expanded',o);">☰</button>
  </div></nav>
</header>`;

const crumb = (parts) => `<nav class="crumb" aria-label="Brotkrumen"><div class="wrap">${parts.map((p,i)=>{
  const last = i===parts.length-1;
  return last
    ? `<span class="here">${escapeHtml(p.label)}</span>`
    : `<a href="${p.href}">${escapeHtml(p.label)}</a><span class="sep">›</span>`;
}).join('')}</div></nav>`;

const footer = () => `<footer data-section="footer"><div class="wrap">
  <div class="grid">
    <div class="f-brand">
      <div class="logo-w"><img src="${LOGO}" alt="Hirslanden"></div>
      <p>16 Privatkliniken, 300+ Kompetenzzentren, 3 000+ Ärztinnen und Ärzte — von der Geburt bis ins hohe Alter.</p>
      <a class="phone" href="tel:+41848333999">Healthline · 0848 333 999</a>
    </div>
    <div><h5>Für Patienten</h5><ul>
      <li><a href="/de/corporate/kliniken-und-zentren/kliniken.html">Kliniksuche</a></li>
      <li><a href="/de/corporate/aerzte.html">Ärztesuche</a></li>
      <li><a href="/de/corporate/ueber-uns/kontakt/healthline.html">Healthline</a></li>
      <li><a href="/de/corporate/internationale-patienten.html">Internationale Patienten</a></li>
    </ul></div>
    <div><h5>Für Fachpersonen</h5><ul>
      <li><a href="/de/corporate/zuweiserportal.html">Zuweiserportal</a></li>
      <li><a href="/de/corporate/fortbildung.html">Fortbildung</a></li>
      <li><a href="/de/corporate/forschung.html">Forschung</a></li>
    </ul></div>
    <div><h5>Unternehmen</h5><ul>
      <li><a href="/de/corporate/ueber-uns.html">Über uns</a></li>
      <li><a href="/de/corporate/jobs-und-karriere/karrierepfade.html">Jobs & Karriere</a></li>
      <li><a href="/de/corporate/medien-und-news.html">Medien</a></li>
      <li><a href="/de/corporate/ueber-uns/hingabe.html">Hingabe</a></li>
    </ul></div>
    <div><h5>Hilfe</h5><ul>
      <li><a href="/de/corporate/ueber-uns/kontakt.html">Kontakt</a></li>
      <li><a href="/de/corporate/faq.html">FAQ</a></li>
      <li><a href="/de/corporate/kliniken-und-zentren/hirslanden-in-ihrer-naehe.html">Standorte</a></li>
    </ul></div>
  </div>
  <div class="f-bottom"><span>© 2026 Hirslanden AG, ein Unternehmen der Mediclinic Gruppe</span><span><a href="/de/corporate/impressum.html">Impressum</a> · <a href="/de/corporate/datenschutz.html">Datenschutz</a> · <a href="/de/corporate/cookies.html">Cookies</a></span></div>
</div></footer>`;

const HEAD = (title, desc) => `<!doctype html>
<html lang="de">
<head>
<!-- _provenance: { writtenBy: "stardust:prototype (impeccable craft via build.mjs)", variant: "C", mode: "brand-faithful-A", iaFidelity: "verbatim", surprise: "low", fidelity: "quick", againstDirection: "stardust/direction.md", antiToolboxAudit: "clean" } -->
<meta charset="utf-8" /><meta name="viewport" content="width=device-width,initial-scale=1" />
<title>${escapeHtml(title)}</title>${desc?`<meta name="description" content="${escapeHtml(desc)}">`:''}
<style>${C_CSS}</style>
</head>`;

// ---- Page renderers ----------------------------------------------------

const renderHomeProposed = async () => {
  // Already written by hand; keep as canonical reference for the home template.
  return null;
};

const renderClinicListing = async (slug) => {
  const d = JSON.parse(await fs.readFile(path.join(PAGES_DIR, `${slug}.json`), 'utf8'));
  const h1 = d.headings.find(h=>h.level===1)?.text || 'Unsere Kliniken auf einen Blick';
  const lead = (d.sections.find(s=>s.cls.includes('lead-text'))?.innerText || '').slice(0, 320);
  // Reuse captured "Zur Website" CTAs to derive 16 clinic entries
  const clinicCtas = d.ctas.filter(c => /^Zur(?:\s|$)/.test(c.label) && c.href && c.href.includes('hirslanden.ch')).slice(0, 16);
  const clinicRows = clinicCtas.map((c, i) => {
    const name = c.label.replace(/^Zur\s+/, '').replace(/^die\s+/, '');
    return `<article class="clinic-row" data-section="clinic-row"><div class="thumb"><img src="https://mediclinic.scene7.com/is/image/mediclinic/hirslanden-in-ihrer-naehe-karte?_ck=2024-07-29T11&wid=600" alt=""></div><div><h3 class="name"><a href="${c.href}">${escapeHtml(name)}</a></h3><div class="city">Schweiz</div><div class="info">Private Klinik · Hirslanden-Gruppe</div></div><div class="cta-col"><a class="btn btn-primary btn-sm" href="${c.href}">Zur Klinik</a></div></article>`;
  }).join('\n');

  return `${HEAD(d.meta.title, d.meta.description)}
<style>
.results{display:grid;grid-template-columns:280px 1fr;gap:32px;align-items:start}
@media (max-width:980px){.results{grid-template-columns:1fr}}
.filter-rail{background:#fff;border:1px solid var(--color-border);border-radius:var(--radius-card);padding:20px;position:sticky;top:96px}
.filter-rail h4{font-size:var(--fs-13);letter-spacing:1px;text-transform:uppercase;margin-bottom:14px;color:var(--color-muted)}
.filter-block{padding:14px 0;border-bottom:1px solid var(--color-border)} .filter-block:last-child{border:0;padding-bottom:0}
.filter-block .label{font-size:var(--fs-13);font-weight:600;letter-spacing:.3px;margin-bottom:10px;color:var(--color-text)}
.filter-block label.opt{display:flex;align-items:center;gap:8px;font-size:14px;color:var(--color-text);padding:4px 0;cursor:pointer}
.filter-block input[type=checkbox]{accent-color:var(--color-primary);width:16px;height:16px}
.clinic-row{display:grid;grid-template-columns:200px 1fr auto;gap:24px;align-items:center;background:#fff;border:1px solid var(--color-border);border-radius:var(--radius-card);padding:18px;margin-bottom:12px}
.clinic-row:hover{border-color:var(--color-primary)}
@media (max-width:820px){.clinic-row{grid-template-columns:1fr}}
.clinic-row .thumb{aspect-ratio:5/3;border-radius:var(--radius-card);overflow:hidden;background:#eee}
.clinic-row .thumb img{width:100%;height:100%;object-fit:cover}
.clinic-row .name{font-size:18px;font-weight:600;margin:0 0 4px}
.clinic-row .city{font-size:var(--fs-13);color:var(--color-muted);margin-bottom:6px}
.clinic-row .info{font-size:var(--fs-13);color:var(--color-muted)}
.cta-col{display:flex;flex-direction:column;gap:8px}
</style>
<body data-variant="C" data-template="clinic-listing">
${header({ activeNav: 'kliniken' })}
${crumb([{label:'Hirslanden', href:'/de/corporate.html'}, {label:'Kliniken'}])}
<section class="bg-secondary" style="padding:32px 0" data-section="hero-finder"><div class="wrap">
  <div style="display:grid;grid-template-columns:1fr 1.5fr;gap:32px;align-items:center">
    <div><div class="eyebrow" style="color:#83C8E5">16 Kliniken in der Schweiz</div>
      <h1 style="color:#fff;margin-top:8px;font-size:var(--fs-33)">${escapeHtml(h1)}</h1>
      <p style="color:rgba(255,255,255,.85);margin:14px 0 0;max-width:480px">${escapeHtml(lead)}</p></div>
    <div class="finder-card">
      <div class="finder-tabs"><button class="finder-tab is-active">Klinik</button><button class="finder-tab">Ärztin/Arzt</button><button class="finder-tab">Fachgebiet</button></div>
      <form action="/de/corporate/search.html"><div class="finder-grid">
        <div class="field"><label>Region oder PLZ</label><input type="text" placeholder="z. B. Zürich"></div>
        <div class="field"><label>Fachgebiet</label><select><option>Alle Fachgebiete</option><option>Onkologie</option><option>Kardiologie</option><option>Orthopädie</option></select></div>
        <div class="field"><label>Versicherungsklasse</label><select><option>Alle Klassen</option><option>Allgemein</option><option>Halbprivat</option><option>Privat</option></select></div>
        <div class="field"><label>&nbsp;</label><button class="btn btn-primary" style="width:100%;justify-content:center">Suchen</button></div>
      </div></form>
    </div>
  </div>
</div></section>
<section class="section" data-section="clinic-results"><div class="wrap">
  <div class="head-row"><div><div class="eyebrow">Kliniken</div><h2 style="margin-top:10px">Alle ${clinicCtas.length} Kliniken</h2></div>
  <div class="field" style="min-width:220px"><select><option>Sortieren: Alphabetisch</option><option>Region</option><option>Anzahl Betten</option></select></div></div>
  <div class="results">
    <aside class="filter-rail">
      <h4>Weitere Filter</h4>
      <div class="filter-block"><div class="label">Region</div>
        <label class="opt"><input type="checkbox"> Zürich · Ostschweiz</label>
        <label class="opt"><input type="checkbox"> Aarau · Mittelland</label>
        <label class="opt"><input type="checkbox"> Bern</label>
        <label class="opt"><input type="checkbox"> Luzern · Zentralschweiz</label>
        <label class="opt"><input type="checkbox"> Westschweiz</label>
      </div>
      <div class="filter-block"><div class="label">Sprachen</div>
        <label class="opt"><input type="checkbox"> Deutsch</label>
        <label class="opt"><input type="checkbox"> Französisch</label>
        <label class="opt"><input type="checkbox"> Italienisch</label>
        <label class="opt"><input type="checkbox"> Englisch</label>
      </div>
      <div class="filter-block"><div class="label">Versicherung</div>
        <label class="opt"><input type="checkbox"> Allgemein</label>
        <label class="opt"><input type="checkbox"> Halbprivat</label>
        <label class="opt"><input type="checkbox"> Privat</label>
      </div>
    </aside>
    <div>${clinicRows}</div>
  </div>
</div></section>
${footer()}
</body></html>`;
};

const renderClinicMap = async (slug) => {
  const d = JSON.parse(await fs.readFile(path.join(PAGES_DIR, `${slug}.json`), 'utf8'));
  const h1 = d.headings.find(h=>h.level===1)?.text || 'Hirslanden in Ihrer Nähe';
  const lead = (d.sections.find(s=>s.cls.includes('lead-text'))?.innerText || '').slice(0, 320);
  const clinicCtas = d.ctas.filter(c => /^Zur\s+/.test(c.label) && c.href && c.href.includes('hirslanden')).slice(0, 16);
  const chips = clinicCtas.map(c => `<a class="chip" href="${c.href}">${escapeHtml(c.label.replace(/^Zur\s+/, ''))} <span style="opacity:.6">›</span></a>`).join('');

  return `${HEAD(d.meta.title, d.meta.description)}
<body data-variant="C" data-template="clinic-map">
${header({ activeNav: 'kliniken' })}
${crumb([{label:'Hirslanden', href:'/de/corporate.html'}, {label:'Kliniken', href:'/de/corporate/kliniken-und-zentren/kliniken.html'}, {label:'In Ihrer Nähe'}])}
<section class="hero" data-section="hero"><div class="wrap">
  <div class="text"><div class="eyebrow">Standorte</div><h1>${escapeHtml(h1)}</h1>
    <p class="lede">${escapeHtml(lead || 'Von Bodensee bis Genfersee — die Hirslanden-Gruppe ist in der ganzen Schweiz zu Hause.')}</p>
    <div style="display:flex;gap:12px;flex-wrap:wrap"><a class="btn btn-primary" href="/de/corporate/kliniken-und-zentren/kliniken.html">Alle Kliniken</a><a class="btn btn-outline" href="/de/corporate/ueber-uns/kontakt/healthline.html">Healthline · 0848 333 999</a></div>
    <div class="kpi-strip"><div class="kpi"><div class="n">16</div><div class="l">Privatkliniken</div></div><div class="kpi"><div class="n">5</div><div class="l">Regionen</div></div><div class="kpi"><div class="n">100+</div><div class="l">Zentren</div></div><div class="kpi"><div class="n">24/7</div><div class="l">Notfälle</div></div></div>
  </div>
  <div class="image"><img src="https://mediclinic.scene7.com/is/image/mediclinic/hirslanden-in-ihrer-naehe-karte?_ck=2024-07-29T11&wid=2200" alt="Karte aller Hirslanden-Standorte"><div class="credit">Hirslanden in der Schweiz</div></div>
</div></section>
<section class="section" data-section="region-grid"><div class="wrap">
  <div class="head-row"><div><div class="eyebrow">Nach Region</div><h2 style="margin-top:10px">Standorte in der Schweiz</h2></div></div>
  <div class="chip-row">${chips || '<span class="chip">Klinik Hirslanden Zürich</span>'}</div>
</div></section>
${footer()}
</body></html>`;
};

const renderFachgebiet = async (slug) => {
  const d = JSON.parse(await fs.readFile(path.join(PAGES_DIR, `${slug}.json`), 'utf8'));
  const h1 = d.headings.find(h=>h.level===1)?.text || 'Fachgebiet';
  const lead = (d.bodyParas?.[0] || '').slice(0, 360);
  const intro = (d.sections.find(s=>s.cls.includes('text'))?.innerText || '').slice(0, 360);
  const subHeadings = d.headings.filter(h => h.level === 3 || h.level === 4).slice(0, 16).map(h=>h.text);
  const conditions = subHeadings.length ? subHeadings : ['Krankheitsbild A', 'Krankheitsbild B', 'Krankheitsbild C'];

  return `${HEAD(d.meta.title, d.meta.description)}
<body data-variant="C" data-template="fachgebiet">
${header({ activeNav: 'fachgebiete' })}
${crumb([{label:'Hirslanden', href:'/de/corporate.html'}, {label:'Fachgebiete', href:'/de/corporate/fachgebiete.html'}, {label: h1}])}
<section class="hero" data-section="hero"><div class="wrap">
  <div class="text"><div class="eyebrow">Fachgebiet</div><h1>${escapeHtml(h1)}</h1>
    <p class="lede">${escapeHtml(lead || intro || 'Multidisziplinäre Spezialmedizin in der gesamten Hirslanden-Gruppe.')}</p>
    <div style="display:flex;gap:12px;flex-wrap:wrap"><a class="btn btn-primary" href="/de/corporate/aerzte.html">Spezialist:in finden</a><a class="btn btn-outline" href="/de/corporate/ueber-uns/kontakt/healthline.html">Healthline anfragen</a></div>
    <div class="kpi-strip"><div class="kpi"><div class="n">12+</div><div class="l">Kliniken</div></div><div class="kpi"><div class="n">100+</div><div class="l">Spezialist:innen</div></div><div class="kpi"><div class="n">A–Z</div><div class="l">Krankheitsbilder</div></div><div class="kpi"><div class="n">24/7</div><div class="l">Healthline</div></div></div>
  </div>
  <div class="image"><img src="https://mediclinic.scene7.com/is/image/mediclinic/hirslanden-her-onkologie?_ck=2024-10-31T14:14:16.938Z&wid=2900&dpr=off" alt=""><div class="credit">${escapeHtml(h1)} · Hirslanden</div></div>
</div></section>
<section class="bg-surface" style="padding:0" data-section="tabs"><div class="wrap"><div class="tabs-bar" role="tablist">
  <button class="tab is-active" role="tab" aria-selected="true">Krankheitsbilder<span class="sub">A–Z</span></button>
  <button class="tab" role="tab">Behandlungen<span class="sub">Therapieformen</span></button>
  <button class="tab" role="tab">Zentren<span class="sub">Standorte</span></button>
  <button class="tab" role="tab">Forschung<span class="sub">Studien & Publikationen</span></button>
  <button class="tab" role="tab">Ärzteschaft<span class="sub">Spezialist:innen</span></button>
</div></div></section>
<section class="section" data-section="conditions-list"><div class="wrap">
  <div class="head-row"><div><div class="eyebrow">Krankheitsbilder</div><h2 style="margin-top:10px">Diagnosen A–Z</h2></div><a class="btn-text" href="/de/corporate/krankheitsbilder.html">Alle Krankheitsbilder</a></div>
  <ul class="list-rows">
    ${conditions.map(c => `<li><time>K</time><h4><a href="/de/corporate/krankheitsbilder/${escapeHtml(c.toLowerCase().replace(/\s+/g,'-'))}.html">${escapeHtml(c)}</a></h4><span class="tag">${escapeHtml(h1)}</span><a class="go" href="#">→</a></li>`).join('\n    ')}
  </ul>
</div></section>
${footer()}
</body></html>`;
};

const renderKrankheitsbild = async (slug) => {
  const d = JSON.parse(await fs.readFile(path.join(PAGES_DIR, `${slug}.json`), 'utf8'));
  const h1 = d.headings.find(h=>h.level===1)?.text || 'Krankheitsbild';
  const heroImg = d.heroCandidates[0]?.url || 'https://mediclinic.scene7.com/is/image/mediclinic/hirslanden-her-onkologie?_ck=2024-10-31T14:14:16.938Z&wid=2900&dpr=off';
  const lead = (d.bodyParas?.[0] || '').slice(0, 400);
  const sections = d.headings.filter(h=>h.level===2 && !/datenschutz/i.test(h.text)).slice(0, 6);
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
    ${sections.map((s, i) => `<h2 id="sec-${i}">${escapeHtml(s.text)}</h2>${bodyParas[i] ? `<p>${escapeHtml(bodyParas[i])}</p>` : ''}${bodyParas[i+sections.length] ? `<p>${escapeHtml(bodyParas[i+sections.length])}</p>` : ''}`).join('\n    ')}
  </article>
  <aside><nav class="aside-card"><h4>Auf dieser Seite</h4>
    <ol style="list-style:none;padding:0;margin:0;font-size:14px;counter-reset:t">
      ${sections.map((s, i) => `<li style="counter-increment:t;padding:6px 0;border-bottom:1px solid var(--color-border)"><a href="#sec-${i}">${escapeHtml(s.text)}</a></li>`).join('\n      ')}
    </ol>
    <div style="margin-top:18px"><a class="btn btn-primary" href="/de/corporate/aerzte.html" style="width:100%;justify-content:center">Spezialist:in finden</a>
    <div style="margin-top:14px;font-size:var(--fs-13);color:var(--color-muted);text-align:center">Healthline · <strong style="color:var(--color-text)">0848 333 999</strong></div></div>
  </nav></aside>
</div></div></section>
${footer()}
</body></html>`;
};

const renderDoctor = async (slug) => {
  const d = JSON.parse(await fs.readFile(path.join(PAGES_DIR, `${slug}.json`), 'utf8'));
  const h1 = d.headings.find(h=>h.level===1)?.text || 'Doctor';
  const initials = h1.split(/\s+/).filter(w=>!/^(dr\.|med\.|prof\.|docteur|dr|pd)$/i.test(w)).slice(-2).map(w=>w[0]?.toUpperCase()).join('');
  const sections = d.headings.filter(h=>h.level===2 && !/datenschutz/i.test(h.text)).map(h=>h.text);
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
    <div class="kpi-strip"><div class="kpi"><div class="n">${escapeHtml(sections.length || 4)}</div><div class="l">Bereiche</div></div><div class="kpi"><div class="n">DE</div><div class="l">Sprache</div></div><div class="kpi"><div class="n">CH</div><div class="l">Standort</div></div><div class="kpi"><div class="n">FMH</div><div class="l">Facharzt</div></div></div>
  </div>
  <div class="image" style="background:linear-gradient(135deg,#27455C 0%,#0094D4 100%);min-height:380px"><div style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;color:#fff;font-family:var(--font-sans);font-weight:600"><div style="text-align:center"><div style="width:130px;height:130px;border-radius:50%;background:rgba(255,255,255,.15);display:flex;align-items:center;justify-content:center;font-size:42px;margin:0 auto 18px">${escapeHtml(initials || 'MD')}</div><div style="font-size:11px;letter-spacing:2px;text-transform:uppercase;opacity:.8">Portrait · Platzhalter</div></div></div></div>
</div></section>
<section class="bg-surface" style="padding:14px 0" data-section="meta"><div class="wrap"><div class="meta-strip">
  <span class="item">📍 Hirslanden-Klinik</span>
  <span class="item">🗣 DE · FR · EN</span>
  <span class="item">🩺 Alle Versicherungsklassen</span>
  <span class="item" style="margin-left:auto"><a class="btn-text" href="#termin">Termin anfragen</a></span>
</div></div></section>
<section class="section" data-section="body"><div class="wrap"><div class="two-col">
  <div>
    <div class="eyebrow">Vita & Schwerpunkte</div><h2 style="margin-top:10px;text-transform:none;letter-spacing:0">${escapeHtml(h1)}</h2>
    <article class="article-body" style="margin-top:18px">
      ${bodyParas.slice(0, 4).map(p => `<p>${escapeHtml(p)}</p>`).join('\n      ')}
    </article>
    ${sections.length ? `<h3 style="margin-top:32px;text-transform:none;letter-spacing:0">Bereiche</h3>
    <ul class="list-rows" style="margin-top:8px">${sections.slice(0, 6).map(s => `<li><time>★</time><h4>${escapeHtml(s)}</h4><span class="tag">Hirslanden</span><a class="go" href="#">→</a></li>`).join('\n      ')}</ul>` : ''}
  </div>
  <aside class="aside-card" id="termin">
    <h4>Termin anfragen</h4><p>Wir melden uns innerhalb eines Werktags.</p>
    <form><div class="field" style="margin-bottom:10px"><label>Ihr Name</label><input type="text"></div>
    <div class="field" style="margin-bottom:10px"><label>Telefon</label><input type="tel"></div>
    <div class="field" style="margin-bottom:14px"><label>Anliegen</label><textarea></textarea></div>
    <button class="btn btn-primary" type="submit" style="width:100%;justify-content:center">Anfrage senden</button></form>
    <div style="margin-top:18px;padding-top:18px;border-top:1px solid var(--color-border);font-size:var(--fs-13);color:var(--color-muted)"><div style="margin-bottom:6px;color:var(--color-text);font-weight:600">Lieber telefonisch?</div>Healthline: <strong>0848 333 999</strong></div>
  </aside>
</div></div></section>
${footer()}
</body></html>`;
};

const renderHealthline = async (slug) => {
  const d = JSON.parse(await fs.readFile(path.join(PAGES_DIR, `${slug}.json`), 'utf8'));
  const h1 = d.headings.find(h=>h.level===1)?.text || 'Hirslanden Healthline';
  const lead = (d.bodyParas?.[0] || '').slice(0, 360);
  const sections = d.headings.filter(h=>h.level===2 && !/datenschutz/i.test(h.text));

  return `${HEAD(d.meta.title, d.meta.description)}
<style>
.steps{display:grid;grid-template-columns:repeat(3,1fr);gap:var(--grid-gap)}@media (max-width:820px){.steps{grid-template-columns:1fr}}
.step{background:#fff;border:1px solid var(--color-border);border-radius:var(--radius-card);padding:24px;display:flex;flex-direction:column;gap:10px;position:relative;padding-top:54px}
.step .num{position:absolute;top:18px;left:18px;width:32px;height:32px;border-radius:50%;background:var(--color-primary);color:#fff;display:flex;align-items:center;justify-content:center;font-weight:700;font-size:14px}
.step h3{font-size:17px;text-transform:none;letter-spacing:0}
.step p{font-size:14px;color:var(--color-muted);margin:0}
.phone-card{background:linear-gradient(135deg,#0094D4 0%,#27455C 100%);color:#fff;border-radius:var(--radius-card);padding:24px;text-align:center}
.phone-card .label{font-size:11px;letter-spacing:1.6px;text-transform:uppercase;opacity:.85;margin-bottom:8px}
.phone-card .num{font-size:30px;font-weight:700;letter-spacing:.5px;margin:0}
.phone-card .hours{font-size:var(--fs-13);opacity:.9;margin-top:6px}
</style>
<body data-variant="C" data-template="healthline">
${header({ activeNav: 'healthline' })}
${crumb([{label:'Hirslanden', href:'/de/corporate.html'}, {label:'Healthline'}])}
<section class="hero" data-section="hero"><div class="wrap">
  <div class="text"><div class="eyebrow">Telefonische Gesundheits&shy;beratung</div>
    <h1>${escapeHtml(h1)}</h1>
    <p class="lede">${escapeHtml(lead || 'Eine Frage zur Gesundheit. Eine Stimme, die zuhört. Wir beraten Sie telefonisch und vermitteln den passenden Fachspezialisten.')}</p>
    <div style="display:flex;gap:12px;flex-wrap:wrap;align-items:center"><a class="btn btn-primary" href="tel:+41848333999">☎ 0848 333 999</a><a class="btn btn-outline" href="#rueckruf">Rückruf anfordern</a></div>
    <div class="kpi-strip"><div class="kpi"><div class="n">24/7</div><div class="l">Erreichbar</div></div><div class="kpi"><div class="n">4</div><div class="l">Sprachen</div></div><div class="kpi"><div class="n">&lt; 2 min</div><div class="l">Ø Wartezeit</div></div><div class="kpi"><div class="n">CHF 0.08</div><div class="l">/Min · Festnetz</div></div></div>
  </div>
  <div class="image"><img src="https://mediclinic.scene7.com/is/image/mediclinic/Healthline?_ck=2023-10-25T14:09:24.043Z&wid=1100" alt="Healthline"><div class="credit">Hirslanden Healthline</div></div>
</div></section>
<section class="section" data-section="steps"><div class="wrap">
  <div class="head-row"><div><div class="eyebrow">So funktioniert's</div><h2 style="margin-top:10px">In drei Schritten</h2></div></div>
  <div class="steps">
    <article class="step"><span class="num">1</span><h3>Sie rufen an</h3><p>Schildern Sie unserer medizinischen Fachperson Ihr Anliegen — vertraulich, ohne Termin, in DE / FR / IT / EN.</p></article>
    <article class="step"><span class="num">2</span><h3>Wir hören zu und ordnen ein</h3><p>Gemeinsam klären wir, ob ein Hausarzt-Besuch, eine Klinik-Konsultation oder ein Notfall der richtige nächste Schritt ist.</p></article>
    <article class="step"><span class="num">3</span><h3>Wir vermitteln gezielt weiter</h3><p>Falls nötig, vermitteln wir Sie an eine Fachspezialistin in einer Hirslanden-Klinik in Ihrer Nähe — inklusive Terminvereinbarung.</p></article>
  </div>
</div></section>
<section class="section bg-surface" id="rueckruf" data-section="callback-form"><div class="wrap"><div class="two-col">
  <div><div class="eyebrow">Rückruf anfordern</div><h2 style="margin-top:10px">Wir melden uns</h2>
    <p style="color:var(--color-muted);max-width:520px;margin:14px 0 24px">Lieber nicht warten? Hinterlassen Sie Ihre Kontaktdaten — eine medizinische Fachperson ruft Sie zurück.</p>
    <form><div class="finder-grid">
      <div class="field"><label>Vor- und Nachname</label><input type="text"></div>
      <div class="field"><label>Telefon</label><input type="tel"></div>
      <div class="field"><label>Sprache</label><select><option>Deutsch</option><option>Französisch</option><option>Italienisch</option><option>Englisch</option></select></div>
      <div class="field"><label>Beste Zeit</label><select><option>So schnell wie möglich</option><option>Vormittag</option><option>Nachmittag</option><option>Abend</option></select></div>
    </div>
    <div class="field" style="margin-bottom:14px"><label>Ihr Anliegen (optional)</label><textarea></textarea></div>
    <button class="btn btn-primary" type="submit">Rückruf anfordern</button></form>
  </div>
  <aside><div class="phone-card"><div class="label">Direkt anrufen</div><p class="num">0848 333 999</p><div class="hours">24 Stunden · 7 Tage</div></div></aside>
</div></div></section>
${sections.length ? `<section class="section" data-section="info"><div class="wrap">
  <div class="head-row"><div><div class="eyebrow">Mehr</div><h2 style="margin-top:10px">Weitere Informationen</h2></div></div>
  <ul class="list-rows">${sections.slice(0,5).map(s => `<li><time>i</time><h4>${escapeHtml(s.text)}</h4><span class="tag">Healthline</span><a class="go" href="#">→</a></li>`).join('\n  ')}</ul>
</div></section>` : ''}
${footer()}
</body></html>`;
};

const renderNewsIndex = async (slug) => {
  const d = JSON.parse(await fs.readFile(path.join(PAGES_DIR, `${slug}.json`), 'utf8'));
  const h1 = d.headings.find(h=>h.level===1)?.text || 'Medien & News';
  const newsHeadings = d.headings.filter(h => h.level === 4 || h.level === 3).filter(h => !/^\d+$/.test(h.text) && !/datenschutz|einwilligung|cookie/i.test(h.text)).slice(0, 25);
  const featured = newsHeadings[0] || { text: 'Erstes Symposium der Hirslanden Research Foundation' };
  const archive = newsHeadings.slice(1, 20);

  return `${HEAD(d.meta.title, d.meta.description)}
<style>
.feature-row{display:grid;grid-template-columns:1.3fr 1fr;gap:32px;align-items:center;background:#fff;border:1px solid var(--color-border);border-radius:var(--radius-card);overflow:hidden;margin-bottom:32px}
@media (max-width:820px){.feature-row{grid-template-columns:1fr}}
.feature-row .img{aspect-ratio:16/10;background:#eee;overflow:hidden}
.feature-row .img img{width:100%;height:100%;object-fit:cover}
.feature-row .body{padding:28px 32px}
.feature-row .kicker{font-size:11px;letter-spacing:1.4px;text-transform:uppercase;color:var(--color-primary-deep);font-weight:700;margin-bottom:10px}
.feature-row h3{font-size:var(--fs-26);text-transform:none;letter-spacing:0;line-height:1.2;margin:0 0 12px}
.year-strip{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:18px}
.year-strip a{padding:6px 14px;border-radius:var(--radius-chip);font-size:var(--fs-13);font-weight:600;color:var(--color-text);background:#fff;border:1px solid var(--color-border)}
.year-strip a.is-active{background:var(--color-primary);border-color:var(--color-primary);color:#fff}
</style>
<body data-variant="C" data-template="news-index">
${header()}
${crumb([{label:'Hirslanden', href:'/de/corporate.html'}, {label:'Medien & News'}])}
<section class="bg-secondary" style="padding:32px 0" data-section="hero"><div class="wrap">
  <div style="display:grid;grid-template-columns:1fr 1.2fr;gap:32px;align-items:center">
    <div><div class="eyebrow" style="color:#83C8E5">Newsroom</div><h1 style="color:#fff;margin-top:8px;font-size:var(--fs-33)">${escapeHtml(h1)}</h1></div>
    <div class="finder-card"><form><div class="finder-grid">
      <div class="field"><label>Thema</label><select><option>Alle Themen</option><option>Forschung</option><option>Onkologie</option><option>Personalia</option></select></div>
      <div class="field"><label>Klinik</label><select><option>Alle Kliniken</option><option>Klinik Hirslanden Zürich</option><option>Klinik Im Park</option></select></div>
      <div class="field"><label>Stichwort</label><input type="text" placeholder="Suchen"></div>
      <div class="field"><label>&nbsp;</label><button class="btn btn-primary" style="width:100%;justify-content:center">Filtern</button></div>
    </div></form></div>
  </div>
</div></section>
<section class="section" data-section="archive"><div class="wrap">
  <div class="year-strip"><a href="#" class="is-active">2026</a><a href="#">2025</a><a href="#">2024</a><a href="#">2023</a><a href="#">Archiv</a></div>
  <article class="feature-row"><div class="img"><img src="https://mediclinic.scene7.com/is/image/mediclinic/hirslanden-her-onkologie?_ck=2024-10-31T14:14:16.938Z&wid=2900&dpr=off" alt=""></div>
    <div class="body"><div class="kicker">Aktuell</div><h3><a href="#" style="color:var(--color-text)">${escapeHtml(featured.text)}</a></h3><p style="color:var(--color-muted)">Aus dem Newsroom der Hirslanden-Gruppe.</p><a class="btn btn-outline btn-sm" href="#">Weiterlesen →</a></div></article>
  <div class="head-row" style="margin:32px 0 4px"><div class="eyebrow">Alle Beiträge</div></div>
  <ul class="list-rows">
    ${archive.map((h, i) => `<li><time>2026</time><h4><a href="#">${escapeHtml(h.text)}</a></h4><span class="tag">News</span><a class="go" href="#">→</a></li>`).join('\n    ')}
  </ul>
</div></section>
${footer()}
</body></html>`;
};

const renderNewsArticle = async (slug) => {
  const d = JSON.parse(await fs.readFile(path.join(PAGES_DIR, `${slug}.json`), 'utf8'));
  const h1 = d.headings.find(h=>h.level===1)?.text || 'News article';
  const bodyParas = (d.bodyParas || []).slice(0, 12);
  const deck = (bodyParas[0] || '').slice(0, 280);
  const subHeads = d.headings.filter(h=>h.level===2 && !/datenschutz/i.test(h.text));

  return `${HEAD(d.meta.title, d.meta.description)}
<body data-variant="C" data-template="news-article">
${header()}
${crumb([{label:'Hirslanden', href:'/de/corporate.html'}, {label:'Medien & News', href:'/de/corporate/medien-und-news.html'}, {label: h1.length > 60 ? h1.slice(0,60)+'…' : h1}])}
<section class="bg-surface" style="padding:32px 0 24px" data-section="article-hero"><div class="wrap">
  <div class="eyebrow">News · Forschung</div>
  <h1 style="font-size:36px;text-transform:none;letter-spacing:.1px;line-height:1.15;max-width:880px;margin:14px 0 14px">${escapeHtml(h1)}</h1>
  <p style="font-size:var(--fs-20);color:var(--color-muted);max-width:760px;line-height:1.5;margin:0 0 22px">${escapeHtml(deck)}</p>
  <div class="meta-strip"><span class="item"><strong>Redaktion Hirslanden</strong> · 2026</span><span class="item">⏱ 4 min Lesezeit</span><span class="item" style="margin-left:auto"><a class="btn-text" href="#">Drucken</a></span></div>
</div></section>
<section class="section" data-section="body"><div class="wrap"><div class="two-col">
  <article class="article-body">
    ${bodyParas.slice(0, 3).map(p => `<p>${escapeHtml(p)}</p>`).join('\n    ')}
    ${subHeads.slice(0, 4).map((s, i) => `<h2>${escapeHtml(s.text)}</h2>${bodyParas[i+3] ? `<p>${escapeHtml(bodyParas[i+3])}</p>` : ''}`).join('\n    ')}
    ${bodyParas[bodyParas.length-1] ? `<p>${escapeHtml(bodyParas[bodyParas.length-1])}</p>` : ''}
  </article>
  <aside class="aside-card"><h4>Auf einen Blick</h4>
    <dl class="facts" style="grid-template-columns:1fr"><dt>Quelle</dt><dd>Hirslanden Newsroom</dd><dt>Jahr</dt><dd>2026</dd><dt>Thema</dt><dd>${escapeHtml(subHeads[0]?.text || 'Forschung')}</dd></dl>
    <div style="margin-top:18px;padding-top:18px;border-top:1px solid var(--color-border);font-size:var(--fs-13);color:var(--color-muted)"><div style="margin-bottom:6px;color:var(--color-text);font-weight:600">Medienkontakt</div>medien@hirslanden.ch</div>
  </aside>
</div></div></section>
${footer()}
</body></html>`;
};

const renderJobs = async (slug) => {
  const d = JSON.parse(await fs.readFile(path.join(PAGES_DIR, `${slug}.json`), 'utf8'));
  const h1 = d.headings.find(h=>h.level===1)?.text || 'Jobs & Karriere';
  const lead = (d.bodyParas?.[0] || 'Arbeiten bei Hirslanden — 12 000 Mitarbeitende in 16 Kliniken.').slice(0, 320);
  const subHeads = d.headings.filter(h => h.level === 2 && !/datenschutz/i.test(h.text));

  return `${HEAD(d.meta.title, d.meta.description)}
<style>
.pillar-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:var(--grid-gap)}
@media (max-width:980px){.pillar-grid{grid-template-columns:repeat(2,1fr)}}@media (max-width:520px){.pillar-grid{grid-template-columns:1fr}}
.pillar{background:#fff;border:1px solid var(--color-border);border-radius:var(--radius-card);padding:24px;display:flex;flex-direction:column;gap:10px}
.pillar .ico{width:44px;height:44px;border-radius:50%;background:var(--color-primary-soft);color:var(--color-primary-deep);display:flex;align-items:center;justify-content:center;font-size:22px;font-weight:700}
.pillar h3{font-size:17px;text-transform:none;letter-spacing:0;line-height:1.3}
.pillar p{font-size:14px;color:var(--color-muted);margin:0}
.job-row{display:grid;grid-template-columns:1fr 200px 200px auto;gap:24px;align-items:center;padding:16px 20px;background:#fff;border:1px solid var(--color-border);border-radius:var(--radius-card);margin-bottom:10px}
.job-row:hover{border-color:var(--color-primary)}
@media (max-width:820px){.job-row{grid-template-columns:1fr;gap:8px}}
.job-row .title{font-size:16px;font-weight:600;margin:0 0 4px}
.job-row .where,.job-row .pct{font-size:var(--fs-13);color:var(--color-muted)}
.job-row .where strong,.job-row .pct strong{color:var(--color-text);font-weight:600;display:block;font-size:14px}
.testimonial{background:var(--color-secondary);color:#fff;border-radius:var(--radius-card);padding:32px;display:grid;grid-template-columns:80px 1fr;gap:24px;align-items:start}
@media (max-width:560px){.testimonial{grid-template-columns:1fr}}
.testimonial .avatar{width:80px;height:80px;border-radius:50%;background:rgba(255,255,255,.15);display:flex;align-items:center;justify-content:center;color:#fff;font-weight:700;font-size:22px}
.testimonial blockquote{margin:0;font-size:var(--fs-20);line-height:1.45;color:#fff;font-weight:500}
.testimonial cite{font-style:normal;color:rgba(255,255,255,.8);font-size:14px;display:block;margin-top:14px}
</style>
<body data-variant="C" data-template="jobs-landing">
${header()}
${crumb([{label:'Hirslanden', href:'/de/corporate.html'}, {label:'Jobs & Karriere'}])}
<section class="hero" data-section="hero"><div class="wrap">
  <div class="text"><div class="eyebrow">Jobs & Karriere</div><h1>${escapeHtml(h1)}</h1>
    <p class="lede">${escapeHtml(lead)}</p>
    <div style="display:flex;gap:12px;flex-wrap:wrap"><a class="btn btn-primary" href="#stellen">Offene Stellen</a><a class="btn btn-outline" href="#bewerbung">Initiativ bewerben</a></div>
    <div class="kpi-strip"><div class="kpi"><div class="n">12 000</div><div class="l">Mitarbeitende</div></div><div class="kpi"><div class="n">16</div><div class="l">Kliniken</div></div><div class="kpi"><div class="n">180+</div><div class="l">Offene Stellen</div></div><div class="kpi"><div class="n">35</div><div class="l">Berufsbilder</div></div></div>
  </div>
  <div class="image"><img src="https://mediclinic.scene7.com/is/image/mediclinic/hirslanden-hingabe-pflege-3?_ck=2025-06-19T15:00&wid=1100" alt=""><div class="credit">Pflege · Hirslanden</div></div>
</div></section>
<section class="section" data-section="pillars"><div class="wrap">
  <div class="head-row"><div><div class="eyebrow">Was uns ausmacht</div><h2 style="margin-top:10px">Bei Hirslanden arbeiten</h2></div></div>
  <div class="pillar-grid">
    <article class="pillar"><div class="ico">✚</div><h3>Spitzenmedizin in der Breite</h3><p>16 Kliniken, 300+ Kompetenzzentren — Sie wechseln Spezialisierung oder Standort, ohne den Arbeitgeber zu wechseln.</p></article>
    <article class="pillar"><div class="ico">♡</div><h3>Hingabe als Standard</h3><p>Persönliche Betreuung ist nicht Marketing-Floskel, sondern unser Versprechen — an Patienten wie an Mitarbeitende.</p></article>
    <article class="pillar"><div class="ico">📚</div><h3>Aus- & Weiterbildung</h3><p>Fortbildungsbudget, eigene Hirslanden Academy, Habilitationsförderung.</p></article>
    <article class="pillar"><div class="ico">⚖</div><h3>Flexibilität & Balance</h3><p>Teilzeit ab 40 %, Jobsharing auch in Leitungsfunktionen, Kita-Plätze an grossen Standorten.</p></article>
  </div>
</div></section>
<section class="section bg-surface" id="stellen" data-section="jobs-list"><div class="wrap">
  <div class="head-row"><div><div class="eyebrow">Stellen</div><h2 style="margin-top:10px">Karrierepfade</h2></div></div>
  ${subHeads.slice(0,6).map(s => `<article class="job-row"><div><div class="title">${escapeHtml(s.text)}</div></div><div class="where"><strong>Hirslanden</strong>Schweiz</div><div class="pct"><strong>80–100 %</strong>Per Vereinbarung</div><a class="btn btn-primary btn-sm" href="#">Mehr</a></article>`).join('\n  ')}
</div></section>
<section class="section" data-section="testimonial"><div class="wrap"><div class="testimonial"><div class="avatar">JL</div>
  <div><blockquote>"Ich habe vor zwei Jahren als Pflegerin angefangen und bin jetzt Stationsleitung. Diese Geschwindigkeit gibt es woanders nicht."</blockquote><cite>Eine Mitarbeiterin · Hirslanden (Platzhalter)</cite></div>
</div></div></section>
${footer()}
</body></html>`;
};

// ---- Registry mapping slug → renderer ---------------------------------
const RENDERERS = {
  'home': null, // hand-authored at home-proposed.html
  'kliniken': renderClinicListing,
  'hirslanden-in-ihrer-naehe': renderClinicMap,
  'onkologie': renderFachgebiet,
  'brustkrebs': renderKrankheitsbild,
  'dr-med-jean-pierre-elsig': renderDoctor,
  'healthline': renderHealthline,
  'medien-und-news': renderNewsIndex,
  'news-imageable-genome': renderNewsArticle,
  'karrierepfade': renderJobs,
};

// ---- Main --------------------------------------------------------------
const main = async () => {
  const target = process.argv[2] || 'all';
  await fs.mkdir(OUT_PROTO, { recursive: true });
  const slugs = target === 'all' ? Object.keys(RENDERERS) : [target];
  for (const slug of slugs) {
    const fn = RENDERERS[slug];
    if (!fn) { console.log(`[skip] ${slug} (hand-authored or no renderer)`); continue; }
    try {
      const html = await fn(slug);
      if (html) {
        const out = path.join(OUT_PROTO, `${slug}-proposed.html`);
        await fs.writeFile(out, html);
        console.log(`[ok] ${slug} → ${out} (${html.length} bytes)`);
      }
    } catch (e) {
      console.error(`[fail] ${slug}: ${e.message}`);
    }
  }
};

main().catch(e => { console.error(e); process.exit(1); });

// Export for migrate
export { C_CSS, header, crumb, footer, escapeHtml, RENDERERS, HEAD };
