# BizzMoney

Business money, virtual cards and ad spend in one place.

> **UI only.** No backend, API routes, middleware or server actions. Every screen
> runs on in-browser demo data in `src/lib/demo/` (resets on a full reload) and
> `src/lib/dev/`. The full-stack version lives on `main`.
>
> **Demo bar** (bottom of every signed-in page): **Demo state** (live / new account /
> loading / error) and **Role** (Agency and Business: Admin, Sub Admin, Finance, Ad Manager;
> Client Admin, Client campaign manager; Super Admin). A Business has no clients. Opening a page of another
> area switches to that area's role. The login form still works too (password
> `Demo#2026pass`, e.g. `alex@apexgrowth.example`; any 6 digits for codes).

See [REBUILD_PLAN.md](REBUILD_PLAN.md) for the product scope, phases and UI plan.

## Stack

Next.js 16 (App Router, JavaScript) · CSS Modules + design tokens · Radix UI ·
Zustand · React Hook Form + Zod · Recharts · Plus Jakarta Sans

## Getting started

Requirements: Node 22+.

```bash
npm install
npm run dev                       # http://localhost:5173
```

## Scripts

| Script                            | What it does                                                                                       |
| --------------------------------- | -------------------------------------------------------------------------------------------------- |
| `npm run dev`                     | Dev server                                                                                         |
| `npm run build` / `start`         | Production build / serve                                                                           |
| `npm run lint` · `lint:css`       | ESLint · Stylelint                                                                                 |
| `npm run format` · `format:check` | Prettier write · check                                                                             |
| `npm run check`                   | Everything CI runs (lint, css lint, format, build)                                                 |
| `npm run e2e`                     | Build, then run the Playwright suite in `e2e/` on port 3100 (your dev server on 5173 is untouched) |
| `npm run e2e:only`                | Run the suite again without rebuilding                                                             |
| `npm run shots -- / /login`       | Screenshots at 1440 / 1024 / iPhone 14 into `.screenshots/` (app must be running)                  |

## Project layout

All code lives in `src/`; the repo root only holds config. Empty folders (with `.gitkeep`) are planned modules, filled phase by phase.

```
src/
  app/
    (auth)/            login, register, forgot/set password, two-factor
    (onboarding)/      KYB wizard
    (app)/             signed-in app: dashboard, wallet, cards, transactions, media,
                       marketplaces, rewards, invoices, crypto, capital, agency, team,
                       settings, support
    (admin)/super-admin/  platform console
    pay/[invoiceId]/   public invoice payment page
  components/
    ui/                Button, Toaster, … (Component.jsx + Component.module.css)
    layout/            Sidebar, Topbar, PageHeader
    data/              StatCard, DataTable, charts
    domain/            CardFace, TransactionRow, InvoicePreview…
    icons/             named SVG icon exports (currentColor); brands/ for logos
  lib/                 auth (demo client, roles, nav), hooks, stores (Zustand),
                       utils, validations (Zod), dev/ (static demo data)
    demo/              in-browser demo data: store, role session, wallet, banks,
                       transfers, KYB, cards, accounts, actions/
  styles/              tokens.css · globals.css · utilities.css
```

## Styling rules (short)

- Colors only through CSS variables in `styles/tokens.css` — no hardcoded hex in components.
- Glass surfaces use `.bm_glass`. Global classes: `bm_snake_case`; font helpers `fs_*`, `fw_*`.
- Component and page styles go in `*.module.css` with camelCase class names.
- Never remove focus outlines; use `:focus-visible`.
