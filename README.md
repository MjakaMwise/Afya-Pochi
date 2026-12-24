# Afya Pochi

Afya Pochi ("health wallet") is a **demo**. It shows partners how families in
Kenya could earn points for the preventive care of their children: a clinic
confirms a visit, the parent gets points, and uses them at a pharmacy or towards
another cost of care. 1 point = KES 1.

**All people, clinics and partners in it are invented. Never enter real health
data.** There is no server: what you type stays in your own browser. The page
only loads its font from Google.

## What it shows

- **Parent** (`/app`, made for a phone): wallet, visits that are due for every
  child, vouchers, history, a health report per child, and a bell with new events.
- **New parent** (`/app/onboarding`): sign-up with a sample phone number.
- **Clinic staff** (`/staff`): confirm a visit, dashboard, audit trail with CSV
  export, and the fraud queue of their own clinic.
- **Supervisor** (`/staff/disputes`): releases or refuses claims on hold, with a
  reason that the clinic and the parent can read.

All of them work on the same data. It survives a reload, and other tabs of the
same browser follow along. **Start again** in the yellow bar brings back the
sample families, with dates that fit today.

## A presentation in five minutes

Open two tabs side by side, one for the parent and one for the staff. Press
**Start again** first.

1. **The idea (1 min).** First tab: *Parent*. Amina has KES 1,690. Her son
   Baraka is late for Vitamin A. Open the bell and *Earn*.
2. **A visit earns points (1 min).** Second tab: *Clinic staff*, sign in as Grace
   Achieng, *Issue Points*. Search `0199 000 101`, choose Baraka and
   "Vitamin A, 48 months", press *Issue points*. The first tab shows KES 1,790.
3. **A repeat is stopped (1 min).** Still as Grace: choose Zawadi and
   "6-Week Immunization", which was already recorded. The score is 53, so press
   *Send for review*. Amina's wallet says that 200 points are on hold.
4. **A person decides (1 min).** Second tab: *Sign out*, *Switch role*,
   *Supervisor*. Open the claim, write a reason, press *Refuse*. Amina finds the
   reason in her history.
5. **Points become care (1 min).** First tab: *Redeem*, *Pharmacy*, 100 points.
   The voucher code starts with `DEMO-` and has no value.

With more time: sign up a new parent, or sign in as Daniel Mwangi of the
counselling centre and try a consult for Amina. She must wait 14 days between
two.

## Rules

- Points go to the parent. Children never hold a wallet.
- A claim with an anomaly score of 50 or more is held until a supervisor decides.
  A visit that was already recorded reaches 53 on its own.
- A visit cannot be confirmed before it is due.
- A missed Vitamin A dose cannot be confirmed any more once the next one is due.
- 14 days between two mental-health consults of a parent. A second prenatal
  check-in within 14 days is held.
- Events above 300 points need an invoice (the demo attaches a sample).
- A redemption takes whole points, at least 100, or more if the partner says so.
- Points older than 11 months raise a warning and are used first. The demo never
  removes points.
- Each clinic sees and issues only what is its own.

The dates of the vaccine visits follow the **Kenya National Immunization
Schedule 2025** of the Ministry of Health (revision of 22 October 2025, checked on
24 December 2026,
[PDF](https://osp.nckenya.go.ke/media/uploads/1776707523ATION_SCHEDULE_2025_-_Revision_(1).pdf)).
Yellow fever and malaria vaccines are left out, because only some counties give
them. The point values, the limits above and the health score are samples, not
medical advice.

## Run it

You need [bun](https://bun.sh).

```bash
bun install
bun dev          # http://localhost:5173
bun run test     # all rules and the main ways through the screens
bun run lint     # type check
bun run build    # type check, then build to dist/
bun run preview  # serve the build
```

There is nothing to configure: no keys and no environment variables.

**Deploy:** import the repository in Vercel. `vercel.json` holds the build
settings and sends every address to the app. On another host, serve `dist/` and
send unknown addresses to `index.html`.

## What a real version would need

This demo is not a first version of the real thing. In a browser anyone can
change the data, so before real families use it, it needs at least:

- **Accounts and a server**: sign-in for parents and staff, the rules above
  checked on the server, a database with backups, and a log nobody can change.
- **Data protection**: health data of children is sensitive. Whoever runs it must
  register with the Office of the Data Protection Commissioner
  ([regulations of 2021](https://www.odpc.go.ke/wp-content/uploads/2024/03/THE-DATA-PROTECTION-REGISTRATION-OF-DATA-CONTROLLERS-AND-DATA-PROCESSORS-REGULATIONS-2021.pdf)),
  assess the risks, and ask parents for consent. Get legal advice.
- **Agreements with clinics** that confirm visits, and a way to check who they are.
- **Agreements with partners** that accept vouchers. Nobody has agreed to anything
  yet, and neither has the Social Health Authority (SHA).
- **Money**: who pays for the points, how many there are, and when they end.
- **Health experts** who keep the schedule up to date and approve the texts.

## Where things are

```
src/shared/lib/       the rules: points.ts, schedule.ts, family.ts, and helpers
src/shared/mock/      catalog.ts (visits, points, partners, clinics, limits),
                      seed.ts (sample families, dated back from today)
src/shared/store/     dataStore.ts (data and actions), storage.ts (saving)
src/portals/patient/  screens for parents
src/portals/staff/    screens for clinics and the supervisor
tests/                run with bun
```

Built with React, Vite, TypeScript, Tailwind CSS, Zustand and Recharts.
`CLAUDE.md` explains the structure in more detail.
