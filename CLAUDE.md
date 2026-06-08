# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@AGENTS.md

## What this is

Afya Pochi is a Kenyan preventative-health incentive platform built as an
interactive front-end mockup. All data is mocked locally — there is no backend.
The app ships two connected portals from a single React codebase:

- **Patient portal** (`/app/*`) — mobile-first. Parents track milestones, earn
  wellness points, and redeem them.
- **Staff portal** (`/staff/*`) — desktop-first. Clinic staff issue points,
  review audit trails, and monitor the fraud queue.

A role selector at `/` routes into either portal.

## Tech stack

- **React 18 + Vite + TypeScript** (strict)
- **Tailwind CSS v3** — config in `tailwind.config.js`, PostCSS in
  `postcss.config.js`. Brand tokens live under `theme.extend.colors`.
- **React Router v6** — route tree in `src/App.tsx`
- **Zustand** for state — stores in `src/shared/store/`
- **Recharts** for the facility analytics widgets
- **lucide-react** for icons (the only icon library — do not add others)

Package manager is **bun** (`bun.lock`).

## Commands

- `bun dev` — run the dev server (http://localhost:5173)
- `bun run build` — type-check (`tsc -b`) then production build to `dist/`
- `bun run preview` — serve the production build
- `bun run lint` — type-check only (`tsc --noEmit`)

There is no test framework configured yet. `bun run lint` is the fast
correctness gate; the build runs it too.

## Architecture

Path alias `@/*` maps to `src/*` (see `tsconfig.json` and `vite.config.ts`).

```
src/
  main.tsx                 mounts <App/> inside <BrowserRouter>
  App.tsx                  full route tree (role selector + both portals)
  RoleSelector.tsx         "/" entry — choose Patient or Staff
  index.css                Tailwind directives + base styles
  shared/
    types/index.ts         all domain interfaces (single source of truth)
    mock/seed.ts           seed data + business constants (NOW, thresholds)
    store/
      dataStore.ts         primary Zustand store: collections + all actions
      toastStore.ts        transient toast notifications
      selectors.ts         useActiveParent() hook ties a parent to its data
    lib/format.ts          KES peg, date math, health/anomaly color helpers
    components/            shared UI primitives (Button, Card, Badge, Avatar,
                           HealthRing, Drawer, ToastHost, Input, SegmentedControl)
  portals/
    patient/
      PatientLayout.tsx    bottom-nav shell, max-width mobile column
      screens/             Onboarding, Home, Earn, Redeem, History,
                           Children, HealthReport
    staff/
      StaffLayout.tsx      sidebar shell, redirects to login if no staffUser
      screens/             StaffLogin, IssuePoints, AuditTrail,
                           FacilityDashboard, DisputeQueue
```

### State and data flow

- `dataStore` holds every collection (parents, children, campaigns, milestones,
  transactions, partners, audit entries, disputes) plus the session
  (`role`, `activeParentId`, `staffUser`). It is seeded from `mock/seed.ts` on
  creation and mutated in place by actions.
- Both portals read and write the **same** store. Issuing points in the staff
  portal updates the wallet the patient portal displays.
- Components select narrow slices (e.g. `useDataStore((s) => s.campaigns)`).
  For the active patient account use the `useActiveParent()` hook rather than
  reaching into the store directly.
- Dates are deterministic: `mock/seed.ts` exports a fixed `NOW`, and every
  relative-time helper in `lib/format.ts` measures against it. Do not use
  `new Date()` for "today" in display logic — use `NOW`.

### Business rules (enforced in the store / UI)

These are intentional and load-bearing — preserve them when editing:

- **KES peg**: points display as `KES <amount>` alongside the point count
  (1 pt = KES 1). Use `formatKES` / `formatPoints`.
- **Minors hold no wallet**: every reward routes to the parent. Children carry a
  health score only.
- **Mental-health cooldown**: `MH_COOLDOWN_DAYS` (14). If a parent's last
  consult is within the window, MH milestones are disabled and show
  "Available in X days".
- **Balance expiry**: points older than 11 months raise a wallet warning
  (`pointsExpiringSoon` in the selector).
- **Redemption minimum**: `REDEMPTION_MIN` (100 pts) enforced in `redeemPoints`.
- **Invoice requirement**: events above `INVOICE_THRESHOLD` (300 pts) require an
  invoice upload in the staff Issue Points flow.
- **Anomaly scoring**: `computeAnomaly()` in `dataStore.ts` drives both the live
  preview in Issue Points and the recorded audit score. Score >= 50 surfaces a
  fraud-flag warning.

## Conventions

- Keep new domain types in `shared/types`, new mock records in `mock/seed.ts`.
- Reuse the primitives in `shared/components` before introducing new UI atoms.
- Match the existing Tailwind token usage (`brand`, `accent`, `canvas`) rather
  than hard-coding hex values.
- After changes, run `bun run lint` (strict TS, `noUnusedLocals` is on).
