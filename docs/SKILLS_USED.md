# Agent Skills Used

## Discovered

Project skills (`.agents/skills/umpsa-printing-*`):

- `umpsa-printing-architecture` — folder map, page/component conventions,
  services-only Supabase rule, role model.
- `umpsa-printing-frontend` — React/page styling conventions.
- `umpsa-printing-supabase` — database and RLS conventions.
- `umpsa-printing-security` — key handling and RLS-first authorization.
- `umpsa-printing-ui-design` — design token conventions.
- `umpsa-printing-testing` — verification conventions.

Built-in skills available in this environment include React/TypeScript,
full-stack architecture, CSS architecture, Supabase, web security, testing,
debugging, Git, and Vercel-related skills, plus document skills (docx/pdf/
pptx/xlsx) and browser automation.

## Actually applied

| Skill | How it was used in this restructuring |
|---|---|
| `umpsa-printing-architecture` | Read before any move; every relocation decision (pages, layouts, routes, services, styles placement) follows its folder map and rules. Its `src/` map was preserved verbatim under `frontend/src/` to avoid breaking conventions. |
| Git version control practices | Initialized a repository and committed a snapshot **before** restructuring so every move is a tracked rename and reversible. |
| Supabase conventions | Kept the standard Supabase CLI layout under `database/supabase/` (migrations authoritative; schema/policies folders are docs only); no server code duplicated into `backend/`. |
| Web security practices | Verified no service-role keys or database passwords exist in the frontend; `.env.example` carries only `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`; `.gitignore` excludes all real `.env` files. |
| Testing/build verification | Verified the restructured app with a full production build and route-level checks rather than assuming imports still resolve. |
| Vercel deployment configuration | Added `vercel.json` pointing Vercel at `frontend/` as root directory with the correct build/output directories. |

## Limitations

- No dedicated project skill exists for Vercel or Figma; deployment setup and
  `FIGMA_GUIDE.md` follow standard practice for a Vite + React app.
- The environment's generic skills (React, CSS architecture, etc.) were
  consulted as guidance; the project's own six skills were the binding
  conventions and are the ones whose instructions materially shaped the result.
