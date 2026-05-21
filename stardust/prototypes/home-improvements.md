---
_provenance:
  skill: stardust (improvements pass)
  source: stardust/current/{pages/home.json, _brand-extraction.json, assets/screenshots/home.png}
  load_bearing_for: variant A
  read_by: variants A, B, C
---

# Hirslanden home — identified improvements (load-bearing)

Five specific weaknesses observed in the captured home page. Variant A
must apply ALL of these and ONLY these (no embellishment). Variants
B and C inherit them as the baseline and depart only where their
direction explicitly calls for it.

## 1. Hero text floats on a photograph with no contrast scrim
**Observed.** H1 "KOMPETENZ, DIE VERTRAUEN SCHAFFT" sits centred over
a full-bleed oncology photo (`hirslanden-her-onkologie`, 1440×868
above the fold) with no overlay. On the captured screenshot the
right half of the headline drops onto a hand/skin area where the
type's warm-taupe color collapses against pinkish midtones. WCAG
contrast against the photo is unstable from one viewport crop to
the next.

**Fix.** Apply a diagonal taupe-to-transparent scrim
(`linear-gradient(110deg, rgba(83,76,70,.55) 0%, rgba(83,76,70,.15)
60%, transparent 100%)`) anchored to the headline side. Headline
stays white. The hero photo stays — only its readability changes.

## 2. The five-card "banner slider" hides the brand's actual conversion paths
**Observed.** Directly below the hero is a horizontally-scrolling
strip of 5 promotional cards (Healthline · Hautkrebs · Standorte ·
Hingabe · RSV Baby). It is the SaaS-template circa-2019 carousel —
4 of the 5 cards are below the fold for most users, and the
brand's load-bearing conversion paths (clinic-finder, doctor-finder,
specialty A-Z) are buried THREE sections lower as small icon
quicklinks.

**Fix.** Replace the carousel with a **persistent finder strip**
directly under the hero: three search fields side-by-side —
*Klinik finden*, *Arzt/Ärztin finden*, *Fachgebiet*. The five
promo themes move into a static 5-up teaser grid further down,
no auto-rotation. This is IA-priority preservation: the captured
quicklinks already prove these are the load-bearing paths; the
redesign just stops hiding them.

## 3. The radius vocabulary is inconsistent — 2px cards beside 50px buttons
**Observed.** Captured surface mixes 2px card corners, 18px chip
corners, 50% circles, and 50px pill buttons on the same screen.
The 2px cards make the layout look like a 2017 SharePoint portal
beside the otherwise modern pill CTAs.

**Fix.** Unify cards at **8px** radius (a single token); keep pill
buttons at 50px (the captured signature); keep chip 18px. Three
radius values total, not seven. No new shapes invented.

## 4. The type scale is ad-hoc (no modular ratio)
**Observed.** Captured font sizes: 10, 11, 12, 12.99, 13, 13.01,
13.33, 13.6, 14, 14.4, 16, 18, 22, 24, 34, 40, 42, 70. Nineteen
distinct sizes with no consistent ratio. The result reads as
"every section was built by a different team" — which it
probably was.

**Fix.** Pin a **1.250 (minor-third) modular scale** anchored at
17px base: 14 · 17 · 21 · 26 · 33 · 41 · 51. Headlines, eyebrows,
body, captions, meta all draw from this list. Same Metropolis,
same uppercase H1 — only the rhythm tightens.

## 5. The captured photography is excellent but cropped to thumbnail size
**Observed.** The brand owns warm, specific, documentary-style
care photography (nurse combing patient's hair, hiker checking
phone, real Hirslanden clinic exteriors). In the captured layout
these images appear as 526×303–386px thumbnails in the banner
slider — the brand's strongest visual asset rendered at filler
scale.

**Fix.** Elevate one of these photos per "story section" to a
larger asymmetric frame (≥ 640px wide on desktop, taking ≥ 50% of
the section column-width). The thumbnails-by-default pattern is
the missed opportunity. Captured URLs are reused unchanged.

---

## Notes for variants B and C

- The IA-priority preservation rule (improvement #2) is **mandatory
  for all three variants** — neither B nor C may bury Kliniksuche /
  Ärztesuche / Fachgebiet behind a generic hero CTA.
- The hero photo (`hirslanden-her-onkologie`) and the five teaser
  photos must remain in the same semantic positions. Variants B and
  C may change layout *strategy* but not *which* photo plays which
  role.
- All three variants stay within the Mode-A pinned palette and
  Metropolis typography.
