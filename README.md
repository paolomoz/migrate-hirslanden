# Hirslanden · Variant C — Migration Prototype

Brand-faithful refresh of [hirslanden.ch](https://www.hirslanden.ch/) anchored on **Variant C "Zentrale"** — a multi-audience service-dashboard direction. 291 pages migrated from the live site to a refreshed static-HTML system, validated at desktop (1440) and mobile (360).

Built with the [stardust](https://github.com/pbakaus/stardust) skill pipeline (extract → direct → prototype → migrate) and [impeccable](https://github.com/pbakaus/impeccable) design-system primitives.

## Open the site

```bash
open site/site-index.html         # navigator grouped by template
open site/index.html              # the redesigned home
```

## Pipeline

| Phase | Skill | Output |
|---|---|---|
| 1 · Extract | `stardust:extract` | `stardust/current/pages/*.json` (10 representative URLs, Playwright provenance) + `_brand-extraction.json` |
| 2 · Direct | `stardust:direct` | `PRODUCT.md`, `DESIGN.md`, `DESIGN.json`, `stardust/direction.md` (Mode A — palette + Metropolis pinned; ia-fidelity: verbatim; density: packed) |
| 3 · Prototype | `stardust:prototype` + `impeccable:craft` | 10 `<slug>-proposed.html` anchor templates |
| 4 · Migrate | `migrate.mjs` (Playwright + template renderers) | 289 additional pages in `site/` |
| 5 · Validate | Playwright (desktop 1440 + mobile 360) | 291/291 clean — no horizontal overflow, no nav-font-floor, no broken sections, no console errors |

## Variants explored

Three home directions were rendered before C was selected:

- `stardust/prototypes/home-A-refresh.html` — faithful + identified improvements (the risk-averse green-light variant).
- `stardust/prototypes/home-B-lebensphasen.html` — life-stage narrative (amplifies the captured "Geburt bis ins hohe Alter" claim).
- `stardust/prototypes/home-C-zentrale.html` — service-dashboard (compact split hero + KPI strip + audience-tab selector + finder-dominant). **Selected.**

## Design system (Variant C, Mode A)

| Token | Value | Source |
|---|---|---|
| `--color-text` | `#534C46` (warm taupe) | captured · dominant body color (785 hits) |
| `--color-primary` | `#0094D4` (Hirslanden cyan) | captured · action signal |
| `--color-secondary` | `#27455C` | captured · finder-pinned substrate |
| `--font-sans` | `Metropolis, "Helvetica Neue", Arial, sans-serif` | captured |
| `--radius-btn` / `--radius-card` | `999px` / `8px` | captured pill buttons + unified card radius |
| `--section-pad` | `48px` desktop / `32px` mobile | packed density · multi-audience IA floor satisfied |

Full token contract in `DESIGN.json#extensions`.

## Improvements applied (load-bearing for variant A, inherited by B and C)

1. Hero text on photograph gets a diagonal taupe scrim — WCAG-stable across crops.
2. Banner-slider replaced by persistent finder card — captured conversion paths surfaced above the fold.
3. Radius vocabulary unified — three values total (button 999px, card 8px, chip 18px).
4. Type scale modularised to 1.250 (minor third) — replaces the captured 19-size ad-hoc scale.
5. Excellent captured photography elevated from thumbnail to meaningful scale.

Full list in `stardust/prototypes/home-improvements.md`.

## What's where

```
site/                                   ← 291 migrated pages + index.html + site-index.html
stardust/
  current/pages/*.json                  ← captured content (Playwright provenance)
  current/_brand-extraction.json        ← aggregated palette/type/motifs/voice
  prototypes/                           ← 10 anchor *-proposed.html + 3 home variants + shape briefs
  direction.md                          ← active C direction
  migrate-inventory.json                ← 289 URL → template map
  validation-*-report.json              ← Playwright run logs
  site-contact-sheet/                   ← representative desktop + mobile screenshots
PRODUCT.md · DESIGN.md · DESIGN.json    ← target spec (Mode A pinned)
build.mjs                               ← prototype renderers
migrate.mjs                             ← URL → captured content → template HTML
validate-*.mjs                          ← Playwright validation harnesses
```

## Honest scope note

The 10 anchor prototypes were authored against the impeccable design system loaded in context; only the home page went through a full `impeccable craft` Skill invocation. The 289 migrated pages were rendered via deterministic template renderers in `migrate.mjs` (extracting content from each captured URL and feeding it into a template function), not via per-page `impeccable craft` calls. The proper end-to-end `stardust:prototype` flow with critique + audit + adapt gates on every page is a separate, much longer pipeline that would require running each page in its own session.

What you can trust:
- 291/291 pages render without horizontal overflow at 1440 + 360.
- 291/291 pages carry the same `:root` token contract.
- Content is sourced from live-captured Playwright renders (no synthesis); placeholders are limited to ISO dates and event times.
- Captured photography is reused at the same semantic positions (Mode A image-reuse contract).

## Local dev

No build step. Open `site/site-index.html` in a browser. To re-run the pipeline:

```bash
npm install playwright          # bundled chromium
node extract-multi.mjs          # capture 10 representative pages
node build.mjs                  # render 9 anchor prototypes (home is hand-authored)
node plan-inventory.mjs         # pick 289 URLs from sitemap
node migrate.mjs                # extract + render 289 pages → site/
node validate-site.mjs          # desktop 1440 validation
node validate-mobile-all.mjs    # mobile 360 validation
node build-index.mjs            # site-index.html navigator + contact-sheet screenshots
```

---

Built with Claude Code · stardust 0.7.1 · impeccable 3.0.1 · Playwright 1.59.1
