---
_provenance:
  writtenBy: stardust:direct
  writtenAt: 2026-05-20T16:10:00Z
  mode: brand-faithful-A
  variant: C (Zentrale)
  readArtifacts:
    - stardust/current/_brand-extraction.json
    - stardust/current/DESIGN.md
    - stardust/prototypes/home-C-zentrale.html
colors:
  background: "#FFFFFF"
  surface: "#F7F6F5"
  surfaceMuted: "#EFEDEA"
  text: "#534C46"
  muted: "#72665B"
  primary: "#0094D4"
  primarySoft: "#E5F2F8"
  primaryDeep: "#006FA0"
  secondary: "#27455C"
  accent: "#F43A11"
  border: "#E5E1DC"
typography:
  heading: "Metropolis, 'Helvetica Neue', Arial, sans-serif"
  body: "Metropolis, 'Helvetica Neue', Arial, sans-serif"
  headingCase: "uppercase (H1 + section labels only)"
  baseSize: "16px"
  scale: "modular 1.250 (minor third) — 12 · 13 · 16 · 20 · 26 · 33 · 41"
rounded:
  buttons: "999px"
  cards: "8px"
  inputs: "6px"
  chips: "18px"
spacing:
  sectionPadding:
    desktop: 48
    tablet: 36
    mobile: 32
  gridGap: 20
density: "packed (commercial conversion priority; multi-audience IA)"
breakpoints: [375, 414, 800, 1280, 1440, 1920]
components:
  - button-primary
  - button-outline
  - button-text-arrow
  - card
  - finder-card
  - tab-bar
  - chip
  - list-row
  - service-card
  - person-card
  - aside-card
  - meta-strip
  - kpi-strip
  - footer-mega
---

# Hirslanden — target visual system (Variant C, Zentrale)

## What is pinned (Mode A)
- **Palette tokens** above. Every color present on the captured surface; no
  inventions. `primarySoft`, `surfaceMuted` and `primaryDeep` are derived
  (lighter / darker / softer-tinted) from captured anchors per `colorMeta`
  in DESIGN.json.
- **Type family: Metropolis** (heading + body). Captured. No new fonts.

## What gets refreshed (the craft layer)
- **Modular type scale** replacing the captured ad-hoc 19-size scale.
  Minor third (1.250) anchored at 16px base — improvements list item #4.
- **Card radius unified at 8px.** Buttons stay pill (999px) — captured
  signature. Chips stay 18px. Three radius values total — improvements #3.
- **Section padding 48px desktop / 32px mobile.** Tight rhythm; refuses
  editorial-airy. Multi-audience-IA hard floor (≤ 64 / ≥ 40) satisfied.
- **Cyan reserved for action.** Decorative regions use `primarySoft` or
  `surface`; full cyan only on CTAs, links, focus rings.
- **One shadow token only:** `0 6px 24px -8px rgba(83,76,70,.18)`
  (taupe-toned instead of pure black for warmth).
- **All-caps for H1 + major section labels only.** Sub-heads sentence-case.

## Component vocabulary (abstract — per-page deployment in shape briefs)

- `button-primary` — cyan pill, white text, uppercase 13px label.
- `button-outline` — white fill, cyan border + cyan-deep text.
- `button-text-arrow` — text-only with trailing →, used for "more / see all".
- `finder-card` — sticky-or-headlining white card with tab-bar + grid of
  fields + submit button. The site's load-bearing conversion surface.
- `tab-bar` — sub-page sub-nav, audience-tab pattern on home, local tabs on
  destinations.
- `kpi-strip` — 4-up numeric strip inside hero (right-rail of split panel)
  carrying scale claim or page-specific facts.
- `list-row` — dense horizontal row (date / title / tag / arrow). Used for
  news, FAQ, treatments, related items. Replaces the card-grid pattern
  where the captured site uses one.
- `service-card` — small framed photo + kicker + h3 + p + link. 4-up grid.
- `person-card` — gradient-avatar + name + role + chip. 4-up grid.
- `meta-strip` — single-row strip below hero with address / phone / hours
  / language / authorship glyph icons.
- `aside-card` — sticky 320px aside for forms, fact-lists, contact info on
  two-col templates (doctor profile, healthline form, krankheitsbild).

## System component roles (cross-page, abstract)

- `header` — utility row + main nav row + sticky. Captured.
- `breadcrumb` — sticky below header on every non-home page. Captured.
- `footer` — mega-footer 5 columns + brand block. Captured.
- `finder-pinned` — the page's primary conversion surface; home anchors
  this in `bg-secondary` after audience tabs, finder-results pages anchor
  it in the hero band. Literal layout per page lives in
  `stardust/prototypes/<slug>-shape.md`.

## Voice rules
- **Names-In-Headline-Case for sub-heads.** H1s allow uppercase; H3/H4
  sentence-case.
- **Healthline phone repeated.** The 0848 number is a brand signature; it
  appears in hero CTAs, footer brand block, and Healthline page.
- **Kennzahlen recur.** The 16 / 300+ / 3 000+ / 24/7 set is a per-page
  proof unit — present on home hero, footer, About, and in modified form
  on listing headers.
- **No "atelier", no "the studio", no "mise-en-place"** — editorial
  register refused for this product-commerce brand.

## Tokens (CSS custom-property contract — `:root` block)
```
--color-bg: #FFFFFF;
--color-surface: #F7F6F5;
--color-surface-2: #EFEDEA;
--color-text: #534C46;
--color-muted: #72665B;
--color-primary: #0094D4;
--color-primary-soft: #E5F2F8;
--color-primary-deep: #006FA0;
--color-secondary: #27455C;
--color-accent: #F43A11;
--color-border: #E5E1DC;
--font-sans: "Metropolis","Helvetica Neue",Arial,sans-serif;
--radius-btn: 999px;
--radius-card: 8px;
--radius-input: 6px;
--radius-chip: 18px;
--shadow-card: 0 6px 24px -8px rgba(83,76,70,.18);
--section-pad: 48px;
--section-pad-sm: 32px;
--grid-gap: 20px;
```
