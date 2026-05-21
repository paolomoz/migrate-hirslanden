---
_provenance:
  writtenBy: stardust:direct
  writtenAt: 2026-05-20T16:10:00Z
  mode: brand-faithful-A
  variant: C (Zentrale — service-dashboard)
  readArtifacts:
    - stardust/current/PRODUCT.md
    - stardust/current/_brand-extraction.json
    - stardust/current/pages/home.json
---

# Hirslanden — target PRODUCT

## Register
**brand** (corporate marketing / multi-audience portal). Hirslanden is the
front door of a Swiss private-clinic group; the redesign refreshes a brand
site, not a product / dashboard / e-commerce surface.

## Users
Five audiences must each retain a first-class entry path:

1. **Patients & families** — looking up a clinic, an Ärztin or Arzt, a
   condition (Krankheitsbild), a treatment, or planning a birth.
2. **Referring physicians / external doctors** — the "Ärzte" entry in
   the captured nav signals a doctor-facing path.
3. **Job candidates** — "Jobs" surfaces in utility nav and as a first-class
   quicklink ("Jobs und Karriere"). Recruiting register coexists with
   patient register.
4. **International patients** — captured first-class quicklink, implies
   a multilingual / cross-border audience.
5. **Press / media** — "Medien" in utility nav and `medien-und-news`
   section.

## Product Purpose
Communicate the scale of the group (16 Privatkliniken · 300+
Kompetenzzentren · 3 000+ Ärztinnen und Ärzte), route each audience to
its own finder or information surface, and reinforce a
competence-and-trust positioning *above* functional service paths. The
refresh tightens craft — modular type scale, unified radius vocabulary,
hero scrim, IA-priority preservation — without rewriting strategy.

## Brand Personality
- **Authoritative · formal German medical register.** Captured H1
  "KOMPETENZ, DIE VERTRAUEN SCHAFFT" — declarative uppercase, no slogan
  softener. The redesign keeps uppercase for H1 and major section labels
  only; sub-heads relax to sentence-case to reduce shout-fatigue.
- **Warm-clinical photography.** Captured hero is an oncology care photo;
  sub-cards show hands-on nursing care, real Swiss locations, real
  activities (hiking with phone for Healthline). Reused unchanged at the
  same semantic positions.
- **Scale + reach as primary proof.** The 16 / 300 / 3 000 triplet recurs
  in copy and is elevated to an in-hero KPI strip in Variant C.
- **Holistic / life-stage framing.** "Von der Geburt bis ins hohe Alter,
  von der Prävention bis zur Heilung" stays in lead copy and footers but
  is *not* the visual primary motif of variant C — that role belongs to
  the multi-audience service dashboard (variant B leans into life-stages
  instead).

## Anti-references
- Not consumerised "wellness" / lifestyle health (no juice-bar pastels,
  no leaf vector flourishes).
- Not startup-clinic (no chat-bubble illustrations, no flat geometric
  mascots, no purple-and-pink gradient personas).
- Not editorial magazine (no oversized serif display, no pull-quote-as-art).
- Anti-toolbox guardrail: **Generic-2026-SaaS silhouette refused** —
  centered-stack hero, single-screen value-prop landing, dual-CTA pair on
  primary blue. This is the captured site's worst tendency and is
  explicitly out of scope for the refresh.
- Anti-toolbox guardrail: **Hero text on photographic background without
  contrast scrim refused** — fix #1 in `home-improvements.md`.
- Anti-toolbox guardrail: **Editorial-register vocabulary** ("atelier",
  "the studio", "mise-en-place") is forbidden — Hirslanden is a
  product-commerce-priority healthcare brand, not an editorial outlet.

## Design Principles (target)
1. **IA priority survives.** Clinic finder · doctor finder · specialty
   A–Z · Healthline 0848 number · Jobs · International — every captured
   first-class entry survives the refresh. A variant that hides the
   brand's own conversion path under typography polish is a failure.
2. **Captured photography stays in the same semantic positions.** Hero
   stays hero. Healthline-hike stays Healthline. Skin-cancer photo stays
   in the skin-cancer card. Nurse-care photo stays in the "Hingabe"
   card.
3. **Cyan as action, not as wallpaper.** Primary cyan #0094D4 is the
   conversion signal; decorative regions use `primarySoft` (#E5F2F8) or
   `surface` (#F7F6F5), not full cyan on large surfaces.
4. **Quiet warmth, not clinical sterility.** Body text keeps the
   captured warm taupe `#534C46`. The brand does not become cool-grey
   medtech.
5. **Trust comes from the institution.** No hero doctor portraits as a
   marketing centerpiece, no "meet Dr. X" CTAs unless the captured site
   has them (it does not).

## Accessibility & Inclusion
- WCAG AA on every text-on-substrate pair. Audit at Phase 2.7 — fix #3
  in `home-improvements.md` (cyan on grey card surfaces falling below
  AA) is part of the load-bearing improvements list.
- DE / FR / IT / EN switcher captured in utility nav; preserve.
- Hero photo overlay readability fixed via diagonal taupe scrim per
  improvements #1.
