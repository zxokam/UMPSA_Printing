---
name: umpsa-printing-ui-design
description: "UMPSA Printing design-token and Figma-readiness rules. Use when restyling pages or applying Figma designs."
---

# UMPSA Printing UI / Figma Rules

- Design tokens live only in `src/styles/variables.css` (colours, typography, spacing,
  radius, shadows, nav height). Figma redesign = change tokens + per-page CSS; no
  rewrite of pages or backend.
- Every page has its own CSS file; restyle one page without touching others.
- Interface is intentionally basic and functional now — the project owner supplies
  Figma designs later. Do not build advanced visuals ahead of those designs.
- Do not crop location images; markers/arrows in uploaded images must stay readable
  (upload max 10MB, `object-fit: contain`).
- Neutral dashed placeholders mark every spot awaiting a Figma image.
- Responsive: content max-width 720px, bottom navigation on small screens.
