# Kösten — Expense Manager Dashboard

Next.js 14 + TypeScript + Tailwind + Supabase + FontAwesome + Framer Motion,
built to match the reference dashboard design (balance card, ATM card,
weekly spend chart, invoices, quick actions, last month activities).
Fully responsive down to mobile (bottom nav appears under `md`).

## 1. Install

```bash
npm install
```

## 2. Environment variables

Copy `.env.local.example` to `.env.local` and fill in your Supabase project values
(Project Settings → API in the Supabase dashboard):

```bash
cp .env.local.example .env.local
```

```
NEXT_PUBLIC_SUPABASE_URL=https://YOUR-PROJECT.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=YOUR-ANON-KEY
```

Without these, the dashboard runs fine on **demo data** so you can see it
working immediately — a banner tells you when you're looking at demo data.

## 3. Database

In Supabase → SQL Editor, run `supabase/schema.sql`. It creates:

- `categories` — expense categories (Home, Gas, Security, ...)
- `expenses` — every transaction
- `cards` — ATM/bank cards shown on the dashboard
- `balances` — running total-expense snapshots
- Row Level Security on every table (`auth.uid() = user_id`) so each user
  only ever sees their own data
- `weekly_spend` view used for the bar chart

You'll also need Supabase Auth enabled (email/password or magic link is
enough to start) since every table is scoped to `auth.uid()`.

## 4. Run

```bash
npm run dev
```

Open http://localhost:3000.

## Project structure

```
app/
  layout.tsx        root layout, fonts
  page.tsx           dashboard page — wires everything together
  globals.css
components/
  Sidebar.tsx         left icon rail (desktop)
  Topbar.tsx           search, add expense, notifications, avatar
  BalanceCard.tsx      gold gradient "current balance" card
  ATMCard.tsx          pink/purple gradient card
  LatestActivity.tsx   grouped activity feed (Today/Yesterday)
  WeekSpendChart.tsx   recharts bar chart
  InvoicesCard.tsx     date range + download
  QuickActions.tsx     category shortcuts grid
  MiniStats.tsx        3 small stat widgets
  LastMonthActivities.tsx  transactions table
  AddExpenseModal.tsx  form that inserts into Supabase `expenses`
  MobileNav.tsx        fixed bottom nav (mobile only)
lib/
  supabase/client.ts   browser Supabase client
  supabase/server.ts   server Supabase client (Server Components)
  hooks/useDashboardData.ts  loads real data, falls back to demo data
  types.ts
  icons.ts             FontAwesome icon registry
  mock-data.ts         demo/fallback data
supabase/
  schema.sql           tables, RLS policies, view
```

## What's next (once you confirm this runs)

1. Wire up Supabase Auth (sign in/sign up page) — the modal already checks
   `supabase.auth.getUser()` before inserting.
2. Add category management UI (create/edit categories, pick icon + color).
3. Add edit/delete on activity rows, and filters on the Last Month table.
4. Add charts for monthly totals, category breakdown (pie/donut).
5. Once the web dashboard is solid, port the same Supabase schema to a
   Flutter mobile app (same tables/RLS work as-is).

## Notes

- Icons: `@fortawesome/react-fontawesome` with the free solid set — add more
  icons in `lib/icons.ts` as you add categories.
- Animations: Framer Motion throughout (fade/slide-in on scroll, hover/tap
  micro-interactions, spring-based reveals). Respects `prefers-reduced-motion`.
- Chart library: `recharts` (bar chart for weekly spend, line for trend).
