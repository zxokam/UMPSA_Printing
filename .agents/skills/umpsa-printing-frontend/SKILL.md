---
name: umpsa-printing-frontend
description: "UMPSA Printing React conventions. Use when writing or editing any component or page."
---

# UMPSA Printing Frontend Conventions

- React 18 + Vite, JavaScript (JSX), no TypeScript, no UI framework, no router library.
- Vanilla CSS. Every page imports its own `PageName.css`; shared visual language comes from
  CSS variables in `src/styles/variables.css` — never hardcode colours in components.
- Reusable components live in `src/components/<Name>/` and must not query Supabase directly;
  they receive data via props or call a service module.
- Pages own their state; cross-page state belongs in `src/contexts/`.
- Import depth: student pages use `../../..`, faculty/personal staff pages use `../../../..`.
- Preserve aspect ratio on all location images (`object-fit: contain`, no cropping).
- Tap on pickup images opens `ImagePreview`'s fullscreen viewer.
- No map libraries, no new dependencies without a clear technical reason.
