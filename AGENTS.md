# Agent rules

This is a **React 18 + Vite + TypeScript** single-page app — not Next.js. There
is no `app/` directory, no server components, and no file-system routing.
Routing is explicit in `src/App.tsx` via React Router v6.

Before writing code:

- Read `CLAUDE.md` for the architecture, state model, and business rules.
- Keep the load-bearing business rules intact (KES peg, minors hold no wallet,
  mental-health cooldown, balance expiry, redemption minimum, invoice
  threshold, anomaly scoring, reviews). They are documented in `CLAUDE.md`.
- All data is invented: `src/shared/mock/catalog.ts` and `seed.ts`. There is no
  backend or API layer to call. Never add real people, partners or health data.
- Use the path alias `@/*` (maps to `src/*`).
- Icons come from `lucide-react` only. Do not add another icon library.
- Run `bun run lint` and `bun run test` after changes — strict TypeScript with `noUnusedLocals`
  and `noUnusedParameters` enabled.
