# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@AGENTS.md

## What this is

Afya Pochi is a demo of a Kenyan preventative-health incentive platform, for
showing the idea to partners. There is no backend. All people, clinics and
partners are invented, every page says so, and no real health data may go in.
The app ships two connected portals from a single React codebase:

- **Patient portal** (`/app/*`) — mobile-first. Parents track visits, earn
  wellness points, and redeem them for demo vouchers.
- **Staff portal** (`/staff/*`) — desktop-first. Clinic staff issue points,
  review audit trails, and follow the fraud queue. A supervisor decides about
  claims on hold.

The first screen at `/` leads to a sample parent, the sign-up, the clinic staff
and the supervisor.

## Tech stack

- **React 18 + Vite + TypeScript** (strict)
- **Tailwind CSS v3** — config in `tailwind.config.js`, PostCSS in
  `postcss.config.js`. Brand tokens live under `theme.extend.colors`.
- **React Router v6** — route tree in `src/App.tsx`
- **Zustand** for state — stores in `src/shared/store/`, rules in `src/shared/lib/`
- **Recharts** for the facility analytics widgets
- **lucide-react** for icons (the only icon library — do not add others)

Package manager is **bun** (`bun.lock`).

## Commands

- `bun dev` — run the dev server (http://localhost:5173)
- `bun run build` — type-check (`tsc -b`) then production build to `dist/`
- `bun run preview` — serve the production build
- `bun run lint` — type-check only (`tsc --noEmit`)
- `bun run test` — all tests in `tests/` (bun's own runner, with happy-dom)

Run lint and tests after every change.

## Architecture

Path alias `@/*` maps to `src/*` (see `tsconfig.json` and `vite.config.ts`).

```
src/
  main.tsx                 mounts <App/> inside <ErrorBoundary> and <BrowserRouter>
  App.tsx                  demo notice + full route tree
  RoleSelector.tsx         "/" entry — four ways into the demo
  shared/
    types/index.ts         all domain interfaces (single source of truth)
    mock/catalog.ts        fixed lists (campaigns, partners, clinics, staff) and
                           every number behind the rules
    mock/seed.ts           sample families and events, dated back from today
    lib/                   pure functions, no React:
      points.ts            all rules about points (claims, reviews, wallet, redeem)
      schedule.ts          immunisation schedule, milestones, health score
      family.ts            who can join: sample phone numbers, valid children
      dates.ts phone.ts format.ts codes.ts csv.ts
      notices.ts report.ts stats.ts    bell, health report, dashboard figures
    store/
      dataStore.ts         Zustand store: the data, the session and all actions
      storage.ts           saving in the browser
      selectors.ts         useActiveParent() hook ties a parent to its data
      toastStore.ts        transient toast notifications
    components/            shared UI primitives, DemoNotice, ErrorBoundary
  portals/
    patient/               PatientLayout, ChildFields, screens/
    staff/                 StaffLayout, roles.ts, screens/
tests/                     one file per topic; screens.test.tsx clicks through the app
```

### State and data flow

- `DemoData` holds parents, children, claims, redemptions and the day the sample
  was made. **Nothing that can be worked out is stored**: balances, milestones,
  health scores, audit rows, the fraud queue and notices all follow from it.
- A `Claim` is one visit confirmed by a clinic: `paid`, `held` or `refused`.
- The functions in `points.ts` and `family.ts` take the data and return the next
  data or an error text. The store, the sample data and the previews on screen
  use the same functions, so a rule belongs there and nowhere else.
- Both portals read and write the same store. For the active patient account use
  the `useActiveParent()` hook.
- The data is saved in `localStorage` after the first change and shared by all
  tabs. The session (`activeParentId`, `staffUser`) is in `sessionStorage`, one per
  tab. When `DemoData` changes its shape, raise `VERSION` in `storage.ts`.
- Dates are real. Compare days as `YYYY-MM-DD` text with the helpers in
  `dates.ts`; never cut a day out of an ISO timestamp, which is in UTC.

### Business rules (enforced in `shared/lib`)

These are intentional and load-bearing — preserve them when editing. The numbers
are constants in `mock/catalog.ts`:

- **KES peg**: 1 pt = KES 1. Use `formatKES` / `formatPoints`.
- **Minors hold no wallet**: every reward routes to the parent.
- **Mental-health cooldown**: `MH_COOLDOWN_DAYS` (14) between two consults of a
  parent, for the clinic too. A refused claim does not count.
- **Balance expiry**: unspent points older than `OLD_POINTS_MONTHS` (11) raise a
  wallet warning. The oldest points are spent first; nothing is removed.
- **Redemption minimum**: `REDEMPTION_MIN` (100), whole points, or the higher
  minimum of the partner.
- **Invoice requirement**: events above `INVOICE_THRESHOLD` (300 pts).
- **Anomaly scoring**: `computeAnomaly()` drives the preview and the recorded
  score. A score of `REVIEW_THRESHOLD` (50) or more puts the points on hold; a
  repeated visit scores 53 on its own.
- **Reviews**: only a supervisor decides, once, and with a reason that clinic and
  parent can read.
- **Clinics** issue only their own `categories` and see only their own claims.
- **Missed visits**: a visit with `untilMonths` (Vitamin A) leaves the list from that
  age on, and can then no longer be confirmed.
- **Schedule**: `VISITS` in `schedule.ts` follows the source named there. Change
  the visits, the source and its date, and the test together.

## Conventions

- Keep new domain types in `shared/types`, fixed lists and limits in
  `mock/catalog.ts`, sample events in `mock/seed.ts`.
- Only invented names, and only phone numbers that start with 0199.
- Reuse the primitives in `shared/components` before introducing new UI atoms.
- Match the existing Tailwind token usage (`brand`, `accent`, `canvas`) rather
  than hard-coding hex values.
