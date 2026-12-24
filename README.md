# Afya Pochi

Afya Pochi is a Kenyan preventative-health incentive platform. Families earn
wellness points for completing health milestones (vaccines, check-ups,
mental-health consults), and redeem those points for pharmacy credit,
telemedicine, SHA contributions, and partner vouchers. Clinic staff verify
milestones and issue points, backed by an anomaly-scoring and dispute workflow.

This repository is a fully interactive front-end mockup. All data is seeded
locally — there is no backend.

## Overview

The application ships two connected portals from one codebase, with a role
selector at the root route:

- **Patient portal** (`/app`) — mobile-first. For parents.
- **Staff portal** (`/staff`) — desktop-first. For clinic and mental-health
  partner staff.

Both portals share a single Zustand store, so an action in one portal (for
example, a staff member issuing points) is reflected in the other (the parent's
wallet balance updates).

## Tech stack

| Concern        | Choice                          |
| -------------- | ------------------------------- |
| Framework      | React 18 + Vite                 |
| Language       | TypeScript (strict)             |
| Styling        | Tailwind CSS v3                 |
| Routing        | React Router v6                 |
| State          | Zustand                         |
| Charts         | Recharts                        |
| Icons          | lucide-react                    |
| Package manager | bun                            |

## Getting started

Prerequisites: [bun](https://bun.sh) installed.

```bash
bun install      # install dependencies
bun dev          # start the dev server at http://localhost:5173
```

Open http://localhost:5173 and choose a portal from the role selector.

### Other commands

```bash
bun run build    # type-check (tsc -b) then build to dist/
bun run preview  # serve the production build locally
bun run lint     # type-check only (tsc --noEmit)
```

There is no test framework configured. `bun run lint` is the correctness gate
and is also run as part of `bun run build`.

## Demo accounts and entry points

- **Root** (`/`) — role selector: Patient or Clinic Staff.
- **Patient portal** opens directly on a seeded account (Amina Wanjiku) so the
  Earn and Redeem flows are populated immediately. A separate onboarding/KYC
  wizard is reachable at `/app/onboarding`.
- **Staff login** (`/staff/login`) accepts any password. Pre-filled demo email
  accounts:
  - `grace@clinic.example` — Clinic Staff, Mfano Mother & Child Clinic
  - `daniel@counselling.example` — Mental Health Partner, Mfano Counselling Centre

## Features

### Patient portal

| Screen          | Route              | Summary                                                                 |
| --------------- | ------------------ | ----------------------------------------------------------------------- |
| Onboarding/KYC  | `/app/onboarding`  | Phone, OTP, parent details (National ID), add first child, KYC confirm. |
| Home dashboard  | `/app`             | Greeting, wallet card, family health-score ring, quick actions, upcoming milestones. |
| Earn points     | `/app/earn`        | Milestones grouped per child, status filters, "how to earn" drawer.     |
| Redeem points   | `/app/redeem`      | Category grid, partner list, amount form, animated success state.       |
| History         | `/app/history`     | Chronological earn/redeem feed with running balance and filters.        |
| Children        | `/app/children`    | One card per child; add a child sub-profile.                            |
| Health report   | `/app/report`      | Simulated AI health report (loading skeleton, score, recommendations).  |

### Staff portal

| Screen             | Route             | Summary                                                                  |
| ------------------ | ----------------- | ------------------------------------------------------------------------ |
| Login              | `/staff/login`    | Email and password, role and facility shown on sign-in.                  |
| Facility dashboard | `/staff`          | Points-issued chart, top campaigns, staff leaderboard, concentration alert. |
| Issue points       | `/staff/issue`    | Search patient, select child and campaign, anomaly preview, invoice rule. |
| Audit trail        | `/staff/audit`    | Filterable table of issuance events with anomaly chips, CSV export.      |
| Fraud queue        | `/staff/disputes` | Read-only list of flagged transactions with a 48-hour lifecycle drawer.  |

## Project structure

```
src/
  main.tsx                 mounts <App/> inside <BrowserRouter>
  App.tsx                  route tree for the role selector and both portals
  RoleSelector.tsx         root route — choose Patient or Staff
  index.css                Tailwind directives and base styles
  shared/
    types/index.ts         domain interfaces (single source of truth)
    mock/seed.ts           seed data and business constants
    store/
      dataStore.ts         primary store: collections plus all actions
      toastStore.ts        transient toast notifications
      selectors.ts         useActiveParent() hook
    lib/format.ts          formatting and date/colour helpers
    components/            shared UI primitives
  portals/
    patient/
      PatientLayout.tsx    bottom-nav shell
      screens/             Onboarding, Home, Earn, Redeem, History, Children, HealthReport
    staff/
      StaffLayout.tsx      sidebar shell with auth guard
      screens/             StaffLogin, IssuePoints, AuditTrail, FacilityDashboard, DisputeQueue
```

The path alias `@/*` maps to `src/*`.

## State management

A single Zustand store (`src/shared/store/dataStore.ts`) holds all collections
and session state, seeded from `src/shared/mock/seed.ts`:

- **Collections**: parents, children, campaigns, milestones, transactions,
  partners, audit entries, disputes.
- **Session**: `role`, `activeParentId`, `staffUser`.
- **Actions**: `setRole`, `setActiveParent`, `staffLogin`, `staffLogout`,
  `addChild`, `createParent`, `redeemPoints`, `issuePoints`, and the
  `staffTodayCount` helper.

Components subscribe to narrow slices of the store. For the active patient and
everything attached to it, use the `useActiveParent()` hook in
`shared/store/selectors.ts`.

Toasts are handled by a separate lightweight store (`toastStore.ts`) and
rendered by `ToastHost`, which is mounted once in `App.tsx`.

## Business rules

These rules are implemented in the store and UI and are intended to be
preserved when extending the app:

- **Points peg**: 1 point equals 1 KES. Balances always display the KES amount
  alongside the point count.
- **Minors hold no wallet**: every reward routes to the parent account; children
  carry a health score only.
- **Mental-health cooldown**: 14 days between consults. While on cooldown, the
  mental-health milestone is disabled and shows "Available in X days".
- **Balance expiry**: points older than 11 months trigger a warning on the
  wallet card.
- **Redemption minimum**: 100 points per redemption transaction.
- **Invoice requirement**: clinic events above 300 points require an invoice
  upload before they can be submitted.
- **Anomaly scoring**: each issuance is scored. The Issue Points screen shows a
  live preview, and a score of 50 or above raises a fraud-flag warning and
  enters the dispute workflow.

The relevant constants (`NOW`, `INVOICE_THRESHOLD`, `REDEMPTION_MIN`,
`MH_COOLDOWN_DAYS`) live in `src/shared/mock/seed.ts`. Date logic is
deterministic and measured against the exported `NOW` value rather than the real
current date.

## Seed data

The mock dataset in `src/shared/mock/seed.ts` includes:

- Two parent accounts: Amina Wanjiku and James Otieno.
- Three children across the two parents.
- Campaigns: BCG Vaccine (150), 6-Week Immunization (200), Prenatal Check-In
  (180), Mental Health Consult (200), Vitamin A (100), and Skilled Delivery
  (400, which exercises the invoice-upload path).
- Transactions mixing earns and redemptions, with running balances per parent.
- Twelve redemption partners across four categories (pharmacy, telemedicine,
  SHA, voucher). Their names are invented ("mfano" is Swahili for "example").
- Staff users, facilities, audit entries, and flagged-transaction disputes.

## Notes and limitations

- All state is in memory. A full page reload resets the app to the seed data.
- There is no backend, authentication, or persistence; the staff login accepts
  any credentials and resolves to a demo account.
- The "AI health report" is a simulated asynchronous call returning hardcoded
  JSON; it is not a live model integration.
- The production bundle is relatively large because Recharts is bundled in a
  single chunk. Code-splitting the staff portal would reduce initial load if
  needed.
