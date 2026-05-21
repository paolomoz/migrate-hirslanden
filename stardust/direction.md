---
_provenance:
  writtenBy: stardust:direct
  writtenAt: 2026-05-20T16:10:00Z
  stardustVersion: 0.7.1
  readArtifacts:
    - stardust/current/_brand-extraction.json
    - stardust/current/PRODUCT.md
    - stardust/current/DESIGN.md
    - stardust/prototypes/home-improvements.md
    - stardust/prototypes/home-C-zentrale.html
---

# Hirslanden — direction

## Active

**Phrase (verbatim from user):**
> "Redesign the home page for presales … brand-faithful refresh, clearly
> better than what they have today, still recognisable as themselves."
> *(Then, after reviewing A/B/C variants:)* "Let's proceed with C."

**Restatement in dimensional vocabulary:**
A multi-page brand-faithful refresh of hirslanden.ch anchored on the
"Zentrale" service-dashboard direction. Captured palette + Metropolis
typography pinned. IA preserved verbatim. Density tightened to
multi-audience commercial conversion. Photography reused in semantic
positions. Single variant for this presales pass (not A1/A2/A3 surface
forks).

**Resolved axes** (`reference/intent-dimensions.md`):

| Axis | Value | How resolved |
|---|---|---|
| 1 · register | brand | inherited from current/PRODUCT.md (corporate multi-audience portal) |
| 2 · expressive | committed | warm-clinical specificity preserved; no slogan softeners |
| 3 · distinctiveness | familiar (captured) | brand-faithful pins forbid distinctiveness shifts |
| 4 · density | **packed** (48px desktop / 32px mobile) | user pin: "tight commercial conversion; refuse editorial-airy" — multi-audience hard floor (≤ 64 / ≥ 40) satisfied |
| 5 · tone | authoritative · warm-clinical · scale-as-proof | inherited from captured voice samples + hero copy |
| 6 · audience | 5-set (patients · referring doctors · candidates · international · press) | captured first-class entries; § 8 IA-priority audit makes preservation mandatory |
| 7 · color-temperature | neutral-balanced (warm taupe + cyan) | inherited; not moved |
| 8 · ia-priority | commercial-conversion + phone-conversion + audience-routing + AZ-index | locked under verbatim |
| 9 · ia-fidelity | **verbatim** | user pin: "same section sequences as captured site; surface refresh only" |

**Mode** (`§ Mode-detection precedence`):
Mode A active. Captured brand signal stamped `signal-strong` —
palette has > 12 distinct colors after clustering; Metropolis named in
`type.headingFamily`; cross-page aggregation across 10 extracted pages
confirms type and palette stability. Mode A pinned palette + Metropolis;
no fonts or colors outside the captured surface.

**Divergence (Mode A — most dimensions inert):**

```
decade           ✓ rolled    → 2025-now (digital web refresh)
craft            ✓ rolled    → digital-web (no print-paper overlay)
register         inherited   → corporate multi-audience (from PRODUCT.md)
ground-family    inherited   → stark-white (brand-native; override reason: brand-faithful)
font deck        inherited   → Metropolis (Mode A pin)
palette          inherited   → captured 12-color set + 3 derived (primarySoft, primaryDeep, surfaceMuted)
```

**Brand-faithful inversions** auto-emitted (per
`reference/direction-format.md` § Brand-faithful inversions):

- *Pure-white background retained* — brand ground is stark-white; no
  tint override despite default-mode preference for off-white.
- *Pure-black avoided for body text* — captured site uses warm taupe
  `#534C46` for body, which is the brand's quiet signature; the
  `Avoid pure-black` rule from the anti-toolbox would have replaced it
  with `#0a0a0a` and erased the brand.
- *Uppercase headings retained for H1 + section labels only* — the
  captured site applies CSS uppercase to all headings; the refresh
  scopes it down (sub-heads sentence-case to reduce shout-fatigue).

## Improvements list (load-bearing for variant A · Mode A)

Already authored at `stardust/prototypes/home-improvements.md`. Five
weaknesses, each meeting the specificity bar
(`reference/direct/SKILL.md § Specificity bar`):

1. Hero text on photograph without contrast scrim (WCAG-unstable).
2. The 5-card "banner slider" hides the brand's actual conversion paths.
3. Radius vocabulary inconsistent — 2px cards beside 50px buttons.
4. Type scale ad-hoc — 19 distinct sizes on the home page.
5. Excellent captured photography rendered at thumbnail scale.

The list is read by the C-variant shape briefs for every page; each
brief cites the items it inherits.

## Variant fork

Single variant for this presales pass: **C (Zentrale)**. The user
reviewed A (faithful refresh) + B (Lebensphasen narrative) + C
(service dashboard) and selected C. Other variants exist as on-disk
prototypes but are not extended across the 10-page set in this
direction pass.

Under `ia-fidelity: verbatim`, A1/A2/A3 surface-fork variants would be
the legitimate multi-variant fork shape (per § Phase 2.6 / branch on
ia-fidelity). The user has not requested surface forks for this run;
we render one direction across the page set.

## IA-priority preservation audit (§ 8)

The four locked priorities live in `DESIGN.json.extensions.iaPriorities[]`:

- `commercial-conversion` — Kliniken / Ärzte / Fachgebiete finder above
  the fold on home and as a hero-band on finder-results pages.
- `phone-conversion` — Healthline 0848 number in every page's hero CTA
  or footer brand block.
- `audience-routing` — 5 audiences each retain a first-class entry.
- `AZ-index-pattern` — every destination page links back to its
  `Krankheitsbilder A–Z` or `Behandlungen A–Z` parent.

Every page's shape brief must satisfy all four. A variant that omits
any of them fails the audit and is rejected at prototype Phase 1.

## Command sequence proposed

For each of the 10 extracted slugs:

```
stardust:prototype <slug>
  → Phase 1: author stardust/prototypes/<slug>-shape.md
  → Phase 2: invoke impeccable craft against DESIGN.md + improvements + shape brief
  → Phase 2.5: critique + audit (parallel)
  → Phase 2.7: adapt for 1920/1440/1280/800/414/375 + mobile-nav audit
```

Order picked for incremental review (anchor templates first, then
derivative templates):

1. home (refresh)
2. kliniken (clinic listing — finder destination + clinic-card pattern)
3. hirslanden-in-ihrer-naehe (map + finder)
4. onkologie (Fachgebiet template)
5. brustkrebs (Krankheitsbild — long-form patient page)
6. dr-med-jean-pierre-elsig (doctor profile)
7. healthline (form-heavy conversion)
8. medien-und-news (editorial index)
9. news-imageable-genome (single article)
10. karrierepfade (recruiting landing)

## Pages affected

10 pages: home, kliniken, hirslanden-in-ihrer-naehe, onkologie,
brustkrebs, dr-med-jean-pierre-elsig, healthline, medien-und-news,
karrierepfade, news-imageable-genome — all transition `extracted →
directed`.

The existing freehand prototypes (home-A-refresh.html,
home-B-lebensphasen.html, home-C-zentrale.html) remain as the variant
exploration artifacts that informed this direction; they are not
re-emitted by stardust:prototype against this direction.
