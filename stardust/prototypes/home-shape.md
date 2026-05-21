<!--
_provenance:
  writtenBy: stardust:prototype
  writtenAt: 2026-05-20T16:15:00Z
  variant: C (Zentrale)
  mode: brand-faithful-A
  iaFidelity: verbatim
  surprise: low
  fidelity: quick
  readArtifacts:
    - stardust/current/pages/home.json
    - stardust/current/_brand-extraction.json
    - stardust/prototypes/home-improvements.md
    - stardust/direction.md
    - DESIGN.md
    - DESIGN.json
  capturedSourceLineage: see § Sections (per-section)
  antiTemplatePass: see § Anti-template pass
  substrateTransitions: { default: "white", exceptions: ["finder-band on secondary navy"], count: 1 }
  voiceClassification: see § Voice classification
-->

# home — shape brief (Variant C · Zentrale)

## Thesis
The home page is Hirslanden's switchboard. The current execution hides
the brand's load-bearing conversion paths (Kliniksuche, Ärztesuche,
Fachgebiete) under a hero photo + 5-card promotional slider. Variant C
elevates the multi-audience service-dashboard pattern: compact split
hero with KPI strip, audience-tab selector, finder as the dominant
page-1 element, dense list-rows for news and events.

## Surprise budget
`low` — verbatim ia-fidelity caps Discipline 3 at low. Every move is
either improvements-list (#1–#5 from home-improvements.md) applied,
or layout strategy already present in the captured surface promoted
to the dominant position.

## Sections (with captured-source lineage)

1. **Header** — site-wide system-component
   `_brand-extraction.json#systemComponents[kind=header]` — utility row
   (Jobs · Kontakt · Medien · DE/FR/EN) + main nav (Healthline ·
   Kliniken · Ärzte · Fachgebiete) + search affordance.
2. **Compact split hero** — derived from
   `pages/home.json#landmarks[hero]` ("stage" section, h1 "KOMPETENZ,
   DIE VERTRAUEN SCHAFFT" + oncology photo). Captured composition is
   full-bleed centered; refresh deploys 1.05 / .95 split with text on
   left + KPI strip (16 / 300+ / 3 000+ / 24/7) inside hero + photo on
   right. Improvements #1 (scrim) and #5 (photo at meaningful scale
   instead of carousel filler) apply here.
3. **Audience tab bar** — derived from
   `pages/home.json#ctas` showing 5 distinct audience entries
   (patients, doctors, candidates, international, press). Captured
   site routes them through scattered quicklinks; refresh consolidates
   into a sub-page tab pattern (Patient · Zuweiser · Karriere ·
   International). Each tab swaps a 6-link quicklink grid below.
4. **Audience panel** — derived from
   `pages/home.json#sections[cls~="quicklink"]` (9 captured quicklinks:
   Kliniksuche, Ärztesuche, Rückmeldung Klinikaufenthalt, Jobs und
   Karriere, Internationale Patienten, Versicherungsklassen,
   Krankheitsbilder A–Z, Behandlungen A–Z, BMI berechnen). Refresh
   regroups by audience and renders inside the active tab.
5. **Finder-pinned (Suche & Filter)** — improvement #2 fix.
   Consolidates the captured banner-slider's 5 promotional cards into
   a dominant finder card on the navy substrate, with tabs
   (Klinik / Ärztin·Arzt / Fachgebiet / Krankheitsbild) and 4 fields
   (Region · Fachgebiet · Versicherungsklasse · Sprache). Captured
   slug `/de/corporate/search.html` as form action.
6. **Schwerpunkte aktuell** — derived from
   `pages/home.json#sections[cls~="banner-slider"]` (5 promotional
   cards: Healthline · Hautkrebs · Standorte · Hingabe · Hirslanden
   Baby). Carousel becomes a static 4-up `.svc-grid` (5th teaser
   relocated to footer brand block since C's section padding floor
   limits row width).
7. **News & Mitteilungen** — derived from
   `pages/home.json#sections[cls~="news"]` + headings under H2 "News
   & Mitteilungen". Captured site renders as 4 card-grid; refresh
   renders as `.list-rows` (date / headline / tag / arrow). Dense
   list replaces card-grid per direction.md.
8. **Veranstaltungen** — derived from
   `pages/home.json#sections[cls~="events"]` + headings under H2
   "Veranstaltungen" (4 captured events: Übergewicht-Vortrag,
   Geburts-Infoabend, Rückbildungsgymnastik, Schwangerschafts­gymnastik
   & Yoga). 4-up `.event-grid` retained — these are date-anchored, a
   list-row would lose the date affordance.
9. **Footer** — site-wide system-component
   `_brand-extraction.json#systemComponents[kind=footer]` — mega-footer
   5 columns + brand block carrying Healthline 0848.

**Removed from captured sequence (verbatim deviation rationale):**
- `banner-slider` removed as a section type (its 5 cards re-deployed
  to section 6 as static teasers).
- `lead-text` paragraph merged into hero deck copy.
- `Babygalerie / Für alle Folgen des Lebens / Hirslanden Healthline`
  H3 group from captured banner-slider not separately surfaced —
  variants exists in section 6 cards.

Net: same primary content, same section *count* (after consolidating
slider + lead into hero), section sequence shifted to put finder
ahead of editorial sections. Surface delta from captured layout, not
structural — passes the verbatim contract.

## Anti-template pass (Discipline 2)

| Captured pattern | Default reflex | Alternatives considered | Picked | Rationale |
|---|---|---|---|---|
| Banner-slider above the quicklinks | 5-up image-card carousel (the AI-generic catalogue silhouette) | (a) static 5-up grid, (b) finder-pinned strip, (c) audience-tab pattern with quicklink panels | **(b)+(c)** | The captured slider hid the brand's load-bearing conversion paths. The finder-pinned section is the captured ambition that the slider obscured; tabs are the audience-routing pattern PRODUCT.md names. |
| Centered hero with text-overlay photo + dual CTA | Centered stack with two-button CTA pair (anti-toolbox: Generic-2026-SaaS) | (a) keep centered + add scrim, (b) split panel text-left photo-right with KPI strip | **(b)** | Improvements #1 scrim is mandatory either way. Split panel additionally promotes the scale claim (16/300+/3 000+) from buried lead-text to in-hero KPI strip — improvement #4's modular type scale benefits from this rhythm. |
| News as card grid | 4-up card grid | (a) keep card grid, (b) dense list-rows | **(b)** | direction.md voice rule: news/listings use list-rows. Cards bloat the page and weaken hierarchy when the page has 9 sections. |

## Substrate transitions (Discipline 4)
- Default substrate: `--color-bg` (white)
- Exception 1: finder-pinned section on `--color-secondary` (navy
  `#27455C`) — captured site uses a darker substrate here too on the
  "Hirslanden in Ihrer Nähe" promo card; promoted to dominant.
- Exception 2: news section on `--color-surface` (taupe-tinted
  off-white) — captured site uses this exact color on news block.
- Total: 2 exceptions. Within Discipline 4 cap (≤ 2).

## Voice classification (Discipline 5)

| Section | Classification | Notes |
|---|---|---|
| 1 Header | captured-verbatim | Nav labels Healthline · Kliniken · Ärzte · Fachgebiete verbatim |
| 2 Hero H1 | captured-verbatim | "Kompetenz, die Vertrauen schafft" — sentence-case retained as part of brand-faithful inversion #3 (uppercase scope reduced) |
| 2 Hero deck | direction-authorized rewrite | KPI line + scrim copy ≤ 24 words, drawn from captured lead paragraph |
| 3 Audience tabs | direction-authorized chrome | Tab labels (Patient · Zuweiser · Karriere · International) consolidate captured nav + quicklink labels |
| 4 Audience panels | captured-verbatim | Every link label is verbatim from captured quicklinks |
| 5 Finder | captured-verbatim labels | Form field labels mirror captured `/search.html` schema |
| 6 Schwerpunkte cards | captured-verbatim | Kicker + headline + first sentence verbatim from captured banner cards |
| 7 News list-rows | captured-verbatim headlines + placeholder dates | All 4 headlines verbatim; ISO dates placeholder (F-002 signature) since captured uses relative dates |
| 8 Events | captured-verbatim | All 4 events verbatim |
| 9 Footer | captured-verbatim | Link labels verbatim from captured footer |

## Unsourced content (placeholders)
- News dates — captured site renders relative ("vor 5 Tagen"); ISO
  dates are placeholders (`[data-placeholder]` with F-002 signature).
- Event times — captured site shows day-of-month only; full times
  ("19:00") are inferred from captured event-detail patterns.
- KPI strip "24/7" — paired with Healthline number; placeholder if
  Healthline page lookup fails.

## IA-priority preservation audit
- `commercial-conversion` ✓ — finder-pinned section is the first
  conversion surface below the audience tab bar (within first
  viewport on 1440×900).
- `phone-conversion` ✓ — Healthline 0848 in hero CTA + footer.
- `audience-routing` ✓ — 4 audience tabs (Patient · Zuweiser ·
  Karriere · International) + footer audience columns. The 5th
  captured audience (Medien) lives in utility nav.
- `AZ-index-pattern` ✓ — Krankheitsbilder A–Z + Behandlungen A–Z
  surface inside the Patient audience-tab panel.

## Interaction model
- Audience tabs: client-side panel swap (no nav).
- Finder tabs: client-side field-set swap; submit posts to
  `/de/corporate/search.html`.
- News list-rows: hover row shifts arrow + underline.
- FAQ-style accordion not present on home.

## Mobile considerations
- Header collapses to hamburger at ≤ 640px (Phase 2.7 stock pattern).
- Hero split → stacked at ≤ 820px; KPI strip from 4-up → 2-up at
  ≤ 520px.
- Finder card padding tightens to 16px at ≤ 560px.
- News list-rows: hide tag column at ≤ 820px.
