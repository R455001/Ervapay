# BizzMoney — Rebuild Plan (Next.js + Stitch AI)

> Reference app (purana): `/Users/rahulsoni/Documents/VyrePay` (backend + frontend). Purana code reuse nahi hoga. Is doc me sirf purane app ka **structure aur kaam** samjha gaya hai, taaki naya app 0 se sahi scope ke saath bane.
> Visual reference: dark "glass" dashboard (deep navy + electric blue gradient, rounded cards, glow). Font: **Plus Jakarta Sans**.

---

## 0. Product direction v2 (2026-11-25) — VyrePay se kya alag hai

> **Ye section baaki plan se upar hai.** Section 1 purane app ki samajh hai; jahan dono me fark ho, yahan wala sahi hai.

**Ek line:** Agency apne clients ko **cards + credit** deti hai; client **khud** ad accounts jodta hai aur campaigns banakar yahin se publish karta hai. Client ke campaign performance se uska **credit score** apne aap banta hai, aur usi se credit milta hai.

### 0.1 Do tarah ke users: Agency aur Client
"Business ya Agency" ka chunav **nahi**. Har account ek **agency** hai; uske neeche **Clients**.

| | Agency | Client |
|---|---|---|
| Kaun | Account ka owner, KYB isi ka | Agency ka customer (brand) — agency invite karti hai |
| Paisa | Wallet, add funds, withdraw, banks | Apna **sub-wallet** (agency allocate karti hai) |
| Cards | Clients ko **cards issue** karti hai, limits, freeze | Agency ke diye cards use karta hai (ad accounts ka payment method) |
| Ad accounts | Clients ke dekh sakti hai (read-only) | **Khud connect** karta hai (6 platforms) |
| Campaigns | Performance dekhti hai (read-only) | **Khud banata hai**: Campaign → Ad group → Ad, aur yahin se publish |
| Credit | Score dekhkar **credit deti hai** (limit, rules) | Score aur limit dekhta hai, credit use + repay karta hai |
| Branding | Logo + colors set karti hai | Client app agency ke logo + colors me (white-label, §5.6) |

- **KYB sirf agency ka.** Client sirf agency ke invite se judta hai — alag verification nahi (§0.7).
- Agency ke andar team roles wahi rahenge (Admin, Sub Admin, Finance). Client ke andar naye roles: `client_admin`, `client_member` (campaign banane wala).
- Register form se Business / Agency cards hatenge. Client signup sirf **agency ke invite** se.
- **Auto-replenish** (2026-11-25): client ka wallet tay seema se neeche jaaye to agency wallet se apne aap top-up. Agency har client ke liye on/off, threshold aur top-up amount set karti hai; agency wallet me paisa kam ho to top-up ruke aur alert jaaye.

### 0.2 Credit score + credit facility (agency → client)
**BizzScore** — CIBIL jaisa score, **300–900**, roz apne aap calculate (Inngest job). Har score ke saath **"kyun"** dikhega (kaunse factors ne badhaya / ghataya), taaki fair aur samajh me aane wala ho.

| Factor | Weight (shuruaat, tune karenge) | Kya dekhte hain |
|---|---|---|
| Repayment history | 30% | Credit time pe chukaya? late / missed |
| Campaign performance | 25% | ROAS / CPA trend, target vs actual, conversions |
| Spend consistency | 15% | Pichle 90 din ka spend, roz/hafte ka utaar-chadhaav |
| Credit utilization | 15% | Limit ka kitna % use ho raha hai |
| Ad account health | 10% | Disapproved ads, policy strikes, account disabled |
| Account age + payment behaviour | 5% | Kitna purana, card declines, chargebacks |

- **Suggested limit** = score band × pichle 30 din ka average spend (jaise 750+ → 1.5×, 650–749 → 1×, 550–649 → 0.5×, 550 se kam → credit nahi).
- **Agency control karti hai:** minimum score, max limit, auto-approve kitne tak, fee / interest, repayment cycle (weekly / monthly). Har client ka limit agency badal sakti hai.
- Credit **sirf client ke ad cards pe** chalega (closed loop). Repayment: client ke sub-wallet / bank se auto-debit.
- **Paisa kiska:** agency ke wallet se (agency apne client ko credit de rahi hai). BizzMoney score + tools deta hai. **Launch se pehle legal check** (US business credit / lending rules) — §0.7.
- Agency ke liye BizzMoney ki taraf se apna credit (lending partner ke saath) — baad me, optional.

### 0.3 Ads Manager — client yahin se campaigns banata hai
- **Platforms:** Meta, Google, TikTok, Pinterest, LinkedIn, Snapchat. Backend me ek common interface (`server/providers/ads/<platform>`), har platform ka adapter.
- Client **khud** ad account connect karta hai (OAuth). Payment method = agency ka diya **BizzMoney card** → har campaign ka kharch apne aap match.
- **Campaign → Ad group → Ad:** create, edit, pause, publish. Flow: Draft → Review → Publish. UI me common naam, platform ka apna naam saath me (Meta "ad set", Google/TikTok "ad group", LinkedIn "campaign group"…).
- **Budget guard + approval:** budget (sub-wallet + credit) se zyada set nahi; tay amount se upar approval (client admin, ya agency — setting).
- **Auto rules + alerts:** CPA / ROAS seema par pause; low balance; card decline → ad account alert.
- **Creative library:** client ke images / videos, platform specs (size, ratio, length) check, dobara use.
- **Reporting:** spend, impressions, clicks, CTR, CPA, ROAS — client ko apna, agency ko saare clients ka.
- **API approvals abhi se apply karni hain** (hafton lagte hain): Meta Marketing API (`ads_management`, App Review + Advanced Access), Google Ads developer token (Standard access), TikTok Marketing API, Pinterest Ads API, LinkedIn Marketing Developer Platform (Advertising API), Snapchat Marketing API.

### 0.4 Client billing
Har mahine client ka statement / invoice apne aap: card spend, credit used + fee, agency fee (% ya fixed). Client app me dikhe, card / ACH se pay. Poora Accounting module nahi — sirf client billing.

### 0.5 Rewards
- **Spend rewards:** monthly spend tiers pe cashback → ad credits ya cash (agency ko; agency chahe to clients ko de).
- **Refer & earn:** agency doosri agency refer kare; reward tabhi jab referred agency tay spend cross kare.

### 0.6 Hataya (VyrePay me tha, yahan nahi) — **§0.9 ne badal diya: sab wapas aa raha hai**
- **Marketplaces** (Shopify / Amazon seller connect, orders, inventory)
- **Accounting module** (invoice editor, recurring invoices, QuickBooks sync) — client billing (§0.4) rahega
- **Ad account request** flow
- Amazon Ads platform list me nahi hai (zaroorat ho to baad me adapter).
- Crypto / Bridge: hataya nahi, "baad me" hi rahega.

### 0.7 Decided (2026-11-25)
1. **Client verification:** sirf agency ka invite kaafi hai — client ka alag KYB nahi. Agency apne clients ki zimmedar hai.
2. **Credit ka paisa:** agency ke wallet se. Launch se pehle US business-credit rules ka legal check (lawyer / partner) zaroori.
3. **Campaigns sirf client banayega.** Agency ke liye Ads Manager read-only (performance dekhna), koi create / edit / publish nahi.

### 0.8 Naya order
Money MVP (UI-1 … UI-5) → **Clients** (invite, sub-wallet, cards to clients, client app shell) → **Ads: connect + reporting** → **Campaign builder** → **BizzScore + credit** → **Rewards + referral**.

### 0.9 Plan change (2026-12-18): sirf UI, poore app ki
- **Sirf UI banegi**, demo data par. Backend ka kaam ruka hua hai: branch `frontend-only` par backend hata ke `src/mock/` lagaya hai; `main` par backend BE-3c tak hai (Stripe Treasury / Issuing for Connect ke liye US sales approval chahiye).
- **VyrePay ke saare modules wapas** (§0.6 wali list bhi): Accounting (invoices, editor, recurring, ledger + QuickBooks, invoice settings, pay page), Marketplaces (overview, orders, inventory, connections), Crypto funding (stablecoin setup + deposits), role-wise Home (Finance, Ad Manager), settlement calendar, card top-up / return funds, unidentified deposits, ad credits, ad account mapping, campaign health, Vortex rules, request ad account, Developer + Integrations settings, super-admin extras (leads, incomplete onboarding, billing profiles, ad credits, QuickBooks).
- v2 wali cheezein (agency → client, Ads Manager, BizzScore, rewards) jaisi hain waisi rahengi.
- **Har screen pehle Stitch me** — prompts [docs/stitch-prompts.md](docs/stitch-prompts.md) Groups I–P me; export review ke baad hi code.
- Reference: purana app `/Users/rahulsoni/Documents/VyrePay/frontend/src/pages`.
- **Backend-type code hata diya** (2026-12-18): `proxy.js` (middleware), `app/api`, server actions, cookie session, `.env.example`, `docs/backend.md`, TanStack Query. Demo data ab browser me (`src/lib/demo/`). Login ki jagah demo bar me **Role dropdown** (Demo state ke bagal me).
- **Scope = VyrePay jaisa hi.** Bani hui screens rahengi aur ek-ek karke naye UI me redesign hongi; VyrePay ki missing screens add hongi (Groups I–P).

---

## 1. Purana app kya karta hai (samajh)

**Ek line me (purana app):** E-commerce brands aur ad agencies ke liye ek fintech platform — paisa rakhna (virtual bank account), ad spend ke liye virtual cards dena, ad platforms ka performance dikhana, cashback/rewards dena, invoices banana aur accounting sync karna.

### 1.1 Users / Roles

| Role | Kaun hai | Kya dekhta hai |
|---|---|---|
| **Super Admin** | Platform owner (internal team) | Sab businesses, KYB review, billing/cashback profiles, platform QuickBooks, API logs |
| **Admin** | Business ka owner | Poora business app |
| **Sub Admin** | Admin ka helper | Admin jaisa, permission ke hisaab se |
| **Finance** | Accounts team | Finance dashboard, cards, ledger, invoices |
| **Ad Manager** | Marketing team | Ad dashboard, cards, campaigns |

### 1.2 Account types

- **Business** — normal company, khud ka KYB + bank account
- **Agency** — apne **clients** manage karti hai, clients ko fund karti hai, unke ad accounts connect karti hai
- **Client** — agency ke under; khud ka bank account nahi, sirf agency ka diya hua **Wallet balance**

### 1.3 Modules (features)

| # | Module | Kaam |
|---|---|---|
| 1 | **Auth** | Login, register (email OTP), forgot/set password, 2FA (TOTP + recovery codes) |
| 2 | **KYB Onboarding** | 6 step wizard: Basic info → Location → Associated persons → Documents → Additional details → Agreements → Verification |
| 3 | **Home dashboard** | Balance, spend, cashback, recent transactions — role ke hisaab se alag (Admin / Finance / Ad Manager) |
| 4 | **Wallet** | Balance, virtual accounts (routing/account no.), Add funds (ACH/wire **+ card top-up** — Stripe card payment → ~2 business days me wallet me settle), Withdraw, Linked banks (Stripe Financial Connections — Plaid nahi, faisla 2026-12-07), settlement calendar |
| 5 | **Cards** | Virtual cards issue, freeze/unfreeze, reveal, limits, card transactions, card ko wallet se fund karna, return funds |
| 6 | **Transactions / Ledger** | Saare transactions, filters, CSV export, receipts, QuickBooks sync history |
| 7 | **Media Hub** | Meta / Google / TikTok / Amazon ad accounts connect, campaigns → ad groups → ads, campaign health, ad spend reporting, ~~request ad account~~ — **v2: Ads Manager (§0.3)** |
| 8 | ~~**Marketplaces**~~ | ~~Shopify / Amazon connect, orders, inventory, overview~~ — **hataya (§0.5)** |
| 9 | **Rewards** | Cashback (dashboard + statement PDF), Ad credits, Refer & earn |
| 10 | ~~**Accounting**~~ | ~~Invoices (create/edit/preview/send), recurring invoices, invoice settings, payment methods~~ — **hataya (§0.5)**; sirf client billing (§0.4) |
| 11 | **Crypto funding** | Bridge KYB + stablecoin deposits |
| 12 | **Capital / Credit (Vortex)** → **v2: BizzScore + agency→client credit (§0.2)** | Ad-credit underwriting engine: application → documents → bank + ad data → score → limit/pricing decision → collection. US-only, legal/vendor approvals pe depend. (feature flag ke peeche; sabse last) |
| 13 | **Agency** | Clients list, unassigned deposits, reward profiles, ad credit allocation — **v2: har account agency (§0.1)** |
| 14 | **Workspace / Settings** | Team & access (invite, roles), permission matrix, branding, 2FA, profile |
| 14b | **Developer** | Business ka **API key** (view/regenerate) + **outgoing webhooks**: endpoint set/delete, secret reveal/rotate, test event, delivery history + retry |
| 15 | **Help & Support** | Support message |
| 16 | **Super Admin console** | Dashboard, onboarding review, Bridge review, accounts + detail, cashback/billing profiles, QuickBooks, API logs, email logs |
| 17 | **Notifications (email)** | Onboarding reminder, incomplete-onboarding report, **bank holiday reminder** (US bank holiday se 7 aur 1 business day pehle "wallet fund kar lo" email), invoice emails, KYB status emails |

### 1.4 Permissions (granular)
`va.*` (accounts), `card.*`, `adplatform.*`, `marketplace.*`, `invoice.*`, `customer.*`, `catalog.*`, `quickbooks.*`, `cashback.*`, `users.*`, `branding.edit`, `business.manage`, `permissions.manage` — har sidebar item aur button inhi se show/hide hota hai.

### 1.5 External integrations (backend side)
Stripe (Connect, Treasury, Issuing, PaymentIntents, Financial Connections), Bridge (crypto), Shopify, Meta Ads, Google Ads, TikTok, Amazon, QuickBooks, Email (SES/SMTP), S3, Redis, SQS, AWS Lambda (email sender).

### 1.6 Background jobs (purane app me) → naye app me Inngest functions

| Job | Kaam | Naye app me kab |
|---|---|---|
| Business daily financial summary | Har business ka roz ka balance/spend/cashback summary | Phase 4 |
| Stripe Issuing reconciliation | Card transactions Stripe se match karna | Phase 4 |
| Bank holiday reminder | US bank holiday se pehle funding reminder email (batched) | Phase 4 |
| Onboarding reminder + incomplete report | KYB adhura chhodne walon ko email, admin ko report | Phase 3 |
| Bank link cleanup | Purane/broken Financial Connections links saaf karna | Phase 4 |
| Invoice scheduler | Recurring invoices banana/bhejna | Phase 6 |
| Cashback maturity sync | Pending cashback ko available banana | Phase 5 |
| Ad credit consumption retry | Fail hua ad-credit deduction dobara | Phase 5 |
| Ad performance score | Campaign health score | Phase 5 |
| Meta / TikTok connection sync, Meta token check | Ad account data sync + token expiry | Phase 5 |
| Shopify sync | Orders/products sync | Phase 5 |
| Outgoing webhook delivery | Business ke endpoint pe events bhejna + retry | Phase 7 (Developer) |

---

## 2. Naya app — Tech stack (Frontend + Backend dono Next.js me)

### 2.1 Backend (Next.js full-stack)

| Concern | Choice | Note |
|---|---|---|
| API | **Route Handlers** (`app/api/v1/**/route.js`) + **Server Actions** (forms) | Mobile/3rd-party ke liye REST bhi khula rahe |
| Database | **PostgreSQL** + **Drizzle ORM** (ya Prisma) | Paisa = ACID transactions zaroori; Mongo se better fit |
| Ledger | **Double-entry ledger** table (debit/credit, immutable entries) | Balance hamesha entries se nikle, cache sirf read ke liye |
| Auth | **Better Auth** (email OTP, password, TOTP 2FA, sessions) | httpOnly cookie sessions |
| Roles/Permissions | `lib/auth/permissions.js` — role presets + per-business overrides | Same check server (API) aur client (UI) dono pe |
| Validation | **Zod** — ek schema, client + server dono me | |
| Background jobs / cron | **Inngest** (ya Trigger.dev) — Next.js route se chalta hai | Reminders, daily summary, sync jobs, retries; Vercel cron single-process jobs ke liye theek nahi |
| Webhooks | `app/api/webhooks/<provider>/route.js` (e.g. `stripe/`) — `await req.text()` se raw body, signature verify | Stripe, Shopify, QuickBooks, Bridge |
| Idempotency | Webhook event id + idempotency keys table | Double credit na ho |
| Cache / rate limit | **Upstash Redis** | Permission cache, OTP rate limit |
| Files | S3 / R2 (presigned upload) | KYB documents |
| Email | **Resend** + React Email templates | |
| Logs / monitoring | Sentry + structured logs; `api_logs` table provider calls ke liye | |
| Hosting | Vercel (web) + Neon/Supabase (Postgres) — ya Docker pe self-host | |

> **Rule:** Business logic `server/` folder me (services), route handlers sirf thin wrapper. Kal ko backend alag karna pade to `server/` utha ke le ja sakte hain.

### 2.2 Frontend

| Layer | Choice | Kyun |
|---|---|---|
| Framework | **Next.js 15+ (App Router) + JavaScript** (JSDoc + `jsconfig.json` path aliases; Zod se runtime type safety) | Route groups, layouts, server components |
| Styling | **Global CSS + CSS Modules** (Next.js built-in) + CSS variables (design tokens) | Koi extra library nahi; theming CSS variables se seedha |
| UI primitives | **Radix UI** (headless) — Dialog, DropdownMenu, Select, Popover, Tooltip, Tabs, Checkbox, Switch | Keyboard/screen-reader logic Radix ka, design hamari CSS Modules ka |
| Font | **Plus Jakarta Sans** via `next/font/google` (weights 400, 500, 600, 700; `display: swap`, CSS var `--font-sans`) | Free (OFL), self-hosted by Next.js, koi license issue nahi |
| Data fetching | **TanStack Query** | Caching, refetch, pagination |
| Client state | **Zustand** (auth session, UI) | Halka |
| Forms | **React Hook Form + Zod** | KYB wizard, invoice editor |
| Tables | **BizzMoney `DataTable`** — user ke `Data-Table-main` (responsive collapsible rows, column `render`, pagination, rows-per-page, skeleton) ke pattern par, Tailwind + glass me rebuild; columns apne aap fold hote hain (column order = importance, aakhri column pehle fold, pehla hamesha dikhe; koi `priority` nahi), sorting, server-side pagination (TanStack Query), a11y | Koi extra library nahi; ledger, cards, campaigns |
| Charts | **Recharts** (gradient area, bar, radial gauge) | Reference design jaisa look |
| Auth | Better Auth session (httpOnly cookie) + `proxy.js` route guard (Next 16 me middleware ka naam proxy hai) | Role + permission check |
| Icons | **Custom SVG icons** — named exports, `currentColor`, `size` prop (`components/icons`) | Tree-shake hota hai, theme color apne aap lagta hai |
| Toasts | **Sonner** (`unstyled` mode + apni CSS) | |
| Testing | Vitest + Playwright | |

### 2.3 Styling rules (CSS)

**Files:**
```
styles/
  tokens.css       → saare theme variables (colors, radius, blur, spacing, shadows, z-index)
  globals.css      → reset, body background + glow, typography, focus ring, scrollbar
  utilities.css    → kam se kam helpers: fs_*, fw_*, .glass, .sr-only, .truncate
components/ui/Button/Button.jsx + Button.module.css     (har component apni module file ke saath)
app/(app)/cards/page.jsx + cards.module.css             (har page apni module file ke saath)
```
`app/layout.js` me sirf ek baar: `tokens.css` → `globals.css` → `utilities.css`.

**Rules:**
1. **Koi hardcoded color nahi** — hamesha `var(--…)`. Hover/border shades `color-mix()` se.
2. **Glass sirf `.glass` utility / tokens se** — har card, sidebar, modal, dropdown isi se. Blur, radius, border fixed.
3. **CSS Modules me prefix nahi** (class pehle se scoped). Global classes pe prefix **`bm_`** (BizzMoney) — sirf underscore, dash wala `bm-` kabhi nahi.
4. Class names **camelCase** module me (`styles.cardHeader`); global classes **snake_case** `bm_` ke saath (`bm_glass`, `bm_sr_only`, `bm_truncate`). Font helpers `fs_14`, `fw_600` bina prefix.
5. **Focus kabhi hide nahi**: `:focus-visible { outline: 2px solid var(--brand); outline-offset: 2px; }`.
6. Checkbox/radio/file inputs `display:none` nahi — Radix ya `.sr-only` se hide.
7. Global `text-transform: capitalize` nahi (email, ID, naam bigadte hain) — sirf zaroorat wali jagah class se.
8. Layout ke liye **CSS Grid / Flex** — Bootstrap grid nahi.
9. Font sizes: fixed scale (12/14/16/18/24/32/40) + headings ke liye `clamp()` fluid size.
10. Status colors (`--success`, `--danger`, `--warning`) fixed — user theme se nahi badlenge.
11. Media queries ek jagah ke breakpoints se: 768 / 1024 / 1280 (custom properties comment me documented).

**Glass utility (reference):**
```css
.glass{
  background: color-mix(in oklab, var(--surface) 64%, transparent);
  backdrop-filter: blur(var(--blur)) saturate(140%);
  border: 1px solid color-mix(in oklab, var(--text) 10%, transparent);
  border-radius: var(--radius-lg);
}
```

### 2.4 Icons rules

- File: `components/icons/index.js` (icons zyada ho jayein to `components/icons/*.jsx` + `index.js` re-export).
- **Named export** har icon ka, naam `Icon` + PascalCase: `IconCard`, `IconWallet`, `IconBank`.
- Hamesha `viewBox` ho, `width/height` `size` prop se, **`fill="currentColor"`** (ya stroke icons me `stroke="currentColor"`).
- Decorative icon pe `aria-hidden`; akela icon button ho to button pe `aria-label`.
- **Brand logos** (Meta, Google, TikTok, Shopify, QuickBooks) alag folder `components/icons/brands/` — inke original colors allowed.
- Koi duplicate icon nahi; naya icon add karne se pehle list check.

```jsx
const base = (size) => ({ width: size, height: size, fill: "currentColor", "aria-hidden": true });
export const IconCard = ({ size = 16, ...p }) => (
  <svg viewBox="0 0 16 16" {...base(size)} {...p}><path d="..." /></svg>
);
// use: import { IconCard } from "@/components/icons";  <IconCard size={20} />
```

---

## 3. Folder structure (Next.js) ✅ skeleton bana hua hai

Saara code **`src/`** me; root pe sirf config files (`package.json`, `next.config.mjs`, `drizzle.config.js`, lint/format configs). Khali folders me `.gitkeep` hai — har phase me bharte jayenge.

```
src/
  app/
    (auth)/            login, register, forgot-password, set-password, two-factor
    (onboarding)/      onboarding (KYB wizard)
    (app)/             -> sidebar + topbar layout
      dashboard/
      wallet/          page, funding/, banks/
      cards/           page, [cardId]/
      transactions/
      clients/         page, [clientId]/ (wallet, cards, ad accounts, billing)
      ads/             overview, campaigns/ (builder), accounts/, creatives/, rules/, reports/
      rewards/         cashback/, refer/
      credit/          agency: credit policy + client limits; client: score + credit
      billing/         client invoices (§0.4)
      crypto/          (baad me)
      team/
      settings/        profile/, security/, branding/, developer/
      support/
    (admin)/super-admin/  dashboard, onboarding, bridge, accounts/[businessId], cashback-profiles,
                          billing-profiles, quickbooks, api-logs, email-logs
    (client)/          client app — wallet, cards, ads manager, credit, invoices (white-label)
    pay/[invoiceId]/   client invoice pay page (no login)
    api/
      auth/[...all]/   Better Auth
      inngest/         background jobs endpoint
      health/          liveness + DB check
      v1/**            REST route handlers (thin)
      webhooks/<provider>/
  server/              BACKEND — sirf server pe chalta hai ("server-only")
    env.js             validated env
    db/                index.js, schema/, migrations/
    auth/              Better Auth config, guards (requireRole, requirePermission)
    services/          wallet, ledger, cards, invoices, media, rewards, team...
    providers/         stripe, ads/{meta,google,tiktok,pinterest,linkedin,snapchat} (adapters)
    jobs/              Inngest client + functions (cron + events)
    emails/            email templates
    theme/             brand theme read/save
  components/          (har component = Folder/Component.jsx + Component.module.css)
    ui/                Button, Input, Select, Modal, Drawer, Tabs, Dropdown, Tooltip, Checkbox, Switch, Badge, Toaster
    layout/            Sidebar, Topbar, Breadcrumb, PageHeader
    data/              StatCard, KpiTile, DataTable, Chart*, Gauge, ProgressBar, Skeleton
    domain/            CardFace, TransactionRow, InvoicePreview, StepTracker...
    icons/             index.js (named SVG exports), brands/
  lib/
    api/               fetch client + per-module services
    auth/              client.js (Better Auth browser client), roles, permissions, nav config
    hooks/  stores/  utils/  validations/
    query-client.js
  styles/
    tokens.css         design tokens (theme variables)
    globals.css        reset, base, typography, focus, scrollbar
    utilities.css      fs_*, fw_*, bm_glass, bm_sr_only
public/
```

**Navigation config** ek hi jagah (`src/lib/auth/nav.js`) — har item pe `roles`, `accountTypes`, `permission`, `featureFlag`. Sidebar aur route guard dono isi se chalenge.

---

## 4. Build phases — **UI pehle, backend baad me** (decision 2026-11-25)

Pehle **saari screens code me** banengi, demo data ke saath (`src/lib/dev/demo-data.js`). Har screen ka design pehle Stitch me approve hoga ([docs/design/stitch/README.md](docs/design/stitch/README.md)). Uske baad backend aayega, jo screens ke peeche asli data lagayega.

**Rule:** demo data ka shape wahi rahe jo API dega. Isse backend aane par sirf data ka source badlega (TanStack Query), UI nahi.

### Part A — UI (demo data)

| Phase | Screens (Stitch #) | Status |
|---|---|---|
| **0. Setup** | Next.js, DB, auth base, styles, tooling, CI | ✅ Done |
| **UI-1. Design system + shell** | 00 Design system, A1 App shell, DataTable, charts, StatCard… | ✅ Done |
| **UI-2. Core money** | C1 Home, C2 Wallet, C3 Add funds, C4 Withdraw, C5 Banks, C6 Cards, C7 Issue card, C8 Card drawer, C9 Transactions | ✅ Done |
| **UI-3. Auth + KYB** | B1 Login, B2 Register + OTP, B3 2FA, B4–B6 KYB wizard, documents, review | ✅ Done |
| **UI-4. Workspace** | D1 Team & access, D2 Branding (theme engine, Section 5.6), Settings tabs | ✅ Done |
| **UI-5. States + responsive pass** | Har screen ke empty / loading / error states, mobile pass, a11y audit (axe in e2e). Session-expired / no-permission screens BE-1 me (asli auth chahiye) | ✅ Done — **UI MVP** |
| **UI-6. Clients** | Agency: clients list + detail, invite client, allocate funds, issue cards to client, auto-replenish. Client app: shell + home (§0.1). Statements list (§0.4) | ✅ Done (client app: home, wallet, cards, billing, team, settings, invite accept) |
| **UI-7. Ads Manager (client app)** | Ad accounts connect (6 platforms), overview + reports, campaign builder (Campaign → Ad group → Ad), budget guard + approvals, auto rules, creative library; agency read-only view (§0.3) | ✅ Done (agency `/ads/campaigns` + `/ads/reports` still placeholders) |
| **UI-8. Credit + Rewards + Super Admin** | BizzScore (score, factors, history), agency credit policy + per-client limits, client credit view (draws, repayments), spend rewards, refer & earn, admin console (§0.2, §0.5) | ✅ Done |
| **UI-9. Remaining pages** | Agency `/ads/campaigns` + `/ads/reports` (read-only, all clients), `/support` (FAQ, message, requests), admin clients / credit / payments / settings | ✅ Done |
| **UI-10. Finishing** | Global search (⌘K palette, scoped per agency / client / admin), notifications panel, card Edit limits, wallet activity CSV, receipt view + upload; cards `?card=` and transactions `?q=` deep links | ✅ Done — **UI complete** (bank linking = Plaid Link and session-expired / no-permission come with BE; crypto later) |
| **UI-11. Home by role** | I1 Finance, I2 Ad Manager | ⬜ Stitch |
| **UI-12. Accounting** | J1 Invoices, J2 Editor, J3 Recurring, J4 Ledger + QuickBooks, J5 Settings, J6 Pay page | ⬜ Stitch |
| **UI-13. Marketplaces** | K1 Overview, K2 Orders, K3 Inventory, K4 Connections | ⬜ Stitch |
| **UI-14. Crypto** | L1 Stablecoin setup, L2 Deposits | ⬜ Stitch |
| **UI-15. Money + media extras** | M1 Settlement calendar, M2 Card top-up / return, M3 Deposits, M4 Ad credits, M5 Ad account mapping, N1 Campaign health, N2 Vortex, N3 Request ad account | ⬜ Stitch |
| **UI-16. Settings + admin extras** | O1 Developer, O2 Integrations, P1 Leads, P2 Incomplete onboarding, P3 Billing profiles, P4 Ad credits, P5 QuickBooks | ⬜ Stitch |

### Part B — Backend (screens ke peeche asli data) — ⏸ ruka hua (§0.9)

Detail plan (`docs/backend.md`) is branch se hata diya — `main` par hai.

| Phase | Scope |
|---|---|
| **BE-1. Auth + tenancy** | users, businesses, roles, permissions; login/OTP/2FA; `proxy.js` + server guards — ✅ Done |
| **BE-2. KYB** | Stripe Connect accounts, persons, documents (S3), webhook status |
| **BE-3. Money** | Ledger, Stripe Treasury (accounts, add funds, withdraw), bank linking (Stripe Financial Connections), Stripe Issuing cards, transactions → **MVP live** |
| **BE-4. Clients** | Client tenancy + roles (`client_admin`, `client_member`), invites, sub-wallets (ledger), allocations, cards to clients, client billing |
| **BE-5. Ads** | Ads adapters (Meta, Google, TikTok, Pinterest, LinkedIn, Snapchat): connect, sync, reporting, campaign create/publish, rules engine (Inngest), creatives (S3) |
| **BE-6. Credit + Rewards + Admin** | BizzScore job (daily), credit policy, limits, draws on cards, auto-repay, cashback tiers, referrals, admin console APIs |
| **BE-7. Hardening** | Playwright E2E, perf, security review, observability |

### MVP scope (final)
| Module | MVP me kya | Baad me |
|---|---|---|
| Auth | Login, register + email OTP, forgot/set password, 2FA | SSO |
| KYB | Full wizard + review status | Bridge/crypto KYB |
| Dashboard | Admin view (KPIs, spend chart, recent txns) | Finance / Ad Manager views |
| Wallet | Balance, account details, add funds (ACH/wire), withdraw, linked banks | Crypto, settlement calendar |
| Cards | Issue, list, detail drawer, freeze/unfreeze, reveal, limits | Top-up, return funds |
| Transactions | Table, filters, CSV export, receipt | — |
| Team (minimal) | Invite member + role select | Full permission matrix |
| Branding (minimal) | Logo + 5 colors (Section 5.6) | Custom domain, email branding |

---

## 5. UI plan (Figma + Stitch AI)

### 5.1 Visual direction
Reference image se sirf **mood** lena hai (layout/branding copy nahi):
- Background: deep navy (`#060B26` → `#0B1437`) radial **electric blue glow** (`#0075FF`) neeche/side se
- Cards: semi-transparent navy glass (`rgba(6,11,38,0.74)` + `backdrop-blur(60px)`), radius **20px**, 1px subtle border
- Accent: electric blue `#0075FF`, cyan `#2CD9FF`, success `#01B574`, danger `#E31A1A`, warning `#FFB547`
- Text: white `#FFFFFF`, muted `#A0AEC0`
- Icons: blue rounded-square tile (12px radius) ke andar white icon
- Charts: gradient area fills, thin rounded bars, radial gauge (satisfaction / score style)

### 5.2 Design tokens (Figma variables → `tokens.css`)

| Token | Value |
|---|---|
| Font family | Plus Jakarta Sans |
| Type scale | 12 / 14 / 16 / 18 / 24 / 32 / 40 (weights 400, 500, 700) |
| Spacing | 4-pt grid: 4, 8, 12, 16, 20, 24, 32, 40 |
| Radius | sm 8 · md 12 · lg 20 · full |
| Shadow / glow | `0 0 40px rgba(0,117,255,0.35)` (focus/active) |
| Breakpoints | 375 mobile · 768 tablet · 1280 desktop · 1440 frame |

### 5.3 Stitch workflow
1. **Pehle design system prompt** (neeche) — ek "style board" screen banwao: colors, type, buttons, inputs, cards, badges, table row, chart styles.
2. Har screen ke liye **alag prompt**, hamesha shuru me "Use the same design system as before" likho.
3. Stitch **Desktop 1440** me generate karo, baad me mobile variant.
4. **Export to Figma** → Figma me: Variables set karo, components bana do (Auto Layout), naming `Category/Component/Variant`.
5. Figma se dev handoff → Figma variables = `styles/tokens.css` ke variables (same naam).
6. **Note:** Stitch ka code export Tailwind/HTML me aata hai — use **sirf reference** maano. Code CSS Modules me khud likhna hai (layout/spacing Figma se lo).
7. Icons Figma se **SVG export** (16/20/24 grid, single color) → `components/icons` me named export.

### 5.4 Base prompt (har screen me pehle chipkao)

```
Fintech SaaS web dashboard called "BizzMoney", dark mode, 1440px desktop.
Logo: wordmark "BizzMoney" with a "BM" monogram in an electric-blue rounded-square tile.
Style: deep navy background (#060B26 to #0B1437) with soft electric-blue radial glow (#0075FF).
Cards are dark translucent glass panels, 20px corner radius, subtle 1px border, generous padding.
Accent electric blue #0075FF, cyan #2CD9FF, green #01B574 for positive, red #E31A1A for negative.
Font: Plus Jakarta Sans. White headings, muted grey-blue (#A0AEC0) labels.
Icons sit in 40px blue rounded-square tiles. Charts use blue gradient area fills and thin rounded bars.
Left sidebar 260px (glass panel), top bar with breadcrumb, search, notifications, avatar.
```

### 5.5 Screen list + prompts

**A. Foundations**
| # | Screen | Prompt (base ke baad) |
|---|---|---|
| A1 | Style board | "Design system sheet: color swatches, typography scale, primary/secondary/ghost buttons, inputs with states, badges (success/pending/failed), stat card, table row, tabs, toggle, modal, drawer." |
| A2 | App shell | "Empty app shell: sidebar with groups Home, Wallet (Balance, Funding, Banks), Cards, Transactions, Media Hub, Marketplaces, Rewards, Accounting, Workspace; collapsible items; help card at bottom." |

**B. Auth & Onboarding**
| # | Screen | Prompt |
|---|---|---|
| B1 | Login | "Split screen: left glowing abstract blue artwork with product tagline, right glass login form (email, password, remember me, forgot link, sign in)." |
| B2 | Register + OTP | "Sign-up form then 6-digit OTP verification screen." |
| B3 | 2FA | "Two-factor setup: QR code, 6-digit input, recovery codes list with copy/download." |
| B4 | KYB wizard | "Business verification wizard, vertical step tracker on left (6 steps), form on right: company basic info. Save draft + Continue." |
| B5 | Documents step | "Upload documents step with drag-drop zones and uploaded file list with status." |
| B6 | Verification status | "Verification in review screen with timeline and expected time." |

**C. Core (MVP)**
| # | Screen | Prompt |
|---|---|---|
| C1 | Home (Admin) | "Home dashboard: 4 KPI cards (Total balance, Card spend this month, Cashback earned, Active cards), welcome card with quick actions (Add funds, Issue card), spend overview gradient area chart (12 months), cashback radial gauge, recent transactions table, connected platforms list." |
| C2 | Home (Finance) | "Finance view: cash in/out chart, upcoming invoices, ledger summary, QuickBooks sync status." |
| C3 | Home (Ad Manager) | "Ad manager view: ad spend by platform (Meta, Google, TikTok, Amazon) bars, ROAS KPI, top campaigns table, card balances." |
| C4 | Wallet – Balance | "Wallet page: big balance card, account list with routing/account numbers (copy buttons), Add funds and Withdraw buttons, balance history chart." |
| C5 | Add funds modal | "Add funds modal: choose ACH pull / Wire / Crypto, amount input, linked bank select, summary." |
| C6 | Withdraw modal | "Withdraw modal with bank select, amount, fee, arrival date." |
| C7 | Linked banks | "Linked banks list with bank logos, status, link new bank button." |
| C8 | Cards list | "Virtual cards page: grid of card visuals (blue gradient glass cards with last 4 digits), filters, Issue card button, table view toggle." |
| C9 | Issue card | "Issue virtual card modal: name, assign to member, spend limit, merchant category restriction, card color." |
| C10 | Card detail | "Right drawer card detail with tabs: About, Transactions, Limits, History; freeze toggle, reveal details button." |
| C11 | Transactions | "Transactions ledger: filters bar (date presets, status, card, category), data table with merchant logo, amount colored, status badge, receipt icon, export CSV." |

**D. Ads Manager (v2, §0.3)**
| # | Screen | Prompt |
|---|---|---|
| D1 | Ads overview | "Ads performance overview: spend, impressions, clicks, CTR, CPA, ROAS KPIs; trend chart; breakdown by platform (Meta, Google, TikTok, Pinterest, LinkedIn, Snapchat) and by client; campaign health." |
| D2 | Campaigns | "Campaigns table with drill-down Campaign > Ad group > Ad, platform icon, client, status, budget, spend, CTR, CPA, ROAS; Create campaign button." |
| D3 | Campaign builder | "Step builder: platform + ad account + client → objective → budget & schedule (shows available wallet + credit, approval note above limit) → audience → ads (creative from library, copy, preview) → review & publish." |
| D4 | Ad accounts | "Connect ad platforms: cards for six platforms with connect status, last sync, linked BizzMoney card as payment method." |
| D5 | Creative library | "Grid of images and videos per client with platform spec badges (ratio, size), upload, filters." |
| D6 | Rules & alerts | "Automation rules list: if CPA > X then pause, low balance alert, card decline alert; create rule drawer." |
| D7 | Spend rewards | "Cashback by monthly spend tier: current tier progress, earned vs pending, history, redeem as ad credits or cash." |
| D8 | Refer & earn | "Referral page: invite link, referred agencies with spend progress to unlock reward, bonus earned." |
| D9 | Client credit | "Client credit: available limit from agency, used, next auto-repayment, BizzScore link, draws and repayments table." |

~~**E. Accounting**~~ — hataya (§0.5). Client billing invoices F-group me hain.

**F. Agency & Workspace**
| # | Screen | Prompt |
|---|---|---|
| F1 | Clients | "Clients table: client name, sub-wallet balance, month spend, ad accounts, cards, Allocate funds button." |
| F2 | Client detail | "Client page: sub-wallet, cards, ad accounts, campaigns, billing settings (fee % or fixed), invoices." |
| F2b | Client app home | "Client home (white-label with agency logo): sub-wallet balance, cards from agency, credit available + BizzScore, campaign results, invoices." |
| F5 | BizzScore | "Credit score page: 300–900 gauge, band, factors that raised / lowered it with explanations, score history chart, suggested limit." |
| F6 | Credit policy (agency) | "Agency credit settings: minimum score, max limit, auto-approve up to, fee, repayment cycle; clients table with score, limit, used, overdue." |
| F3 | Team & access | "Team members table with role badges, invite member modal, permission matrix (roles × permissions checkboxes)." |
| F4 | Settings | "Settings with tabs: Profile, Security (2FA), Branding (logo + color picker), Developer (API keys, webhooks)." |

**G. Super Admin**
| # | Screen | Prompt |
|---|---|---|
| G1 | Admin dashboard | "Platform admin overview: total businesses, volume, KYB pending, revenue charts." |
| G2 | Onboarding review | "KYB review queue table + detail drawer with documents and approve/reject." |
| G3 | Account detail | "Business account detail: profile, balances, cards, fees, activity log." |
| G4 | API logs | "API logs table: provider, endpoint, status code, latency, JSON viewer drawer." |

**H. States (har module ke liye)**
Empty state, loading skeleton, error, success toast, confirm dialog, mobile sidebar (drawer).

### 5.6 Theming / White-label (customizable colors, glass hamesha rahe)

**Default theme = reference image jaisa.** Business apna theme Settings → Branding me badal sakta hai.

**User kya badal sakta hai:**

| Setting | CSS variable | Default |
|---|---|---|
| Logo (light + dark) + favicon | — (URL) | Brand logo |
| Primary / accent color | `--brand` | `#0075FF` |
| Background base | `--bg` | `#060B26` |
| Background glow color | `--glow` | `#0075FF` |
| Sidebar color | `--sidebar` | `#060B26` |
| Card surface color | `--surface` | `#0B1437` |
| Text primary | `--text` | `#FFFFFF` |
| Text muted | `--text-muted` | `#A0AEC0` |

**User kya NAHI badal sakta (fixed = glass identity):**
blur, transparency, border style, radius, shadow/glow strength, spacing, font family.

**Glass kaise bacha rahega:** Glass ka *fill* hamesha chosen color se **derive** hoga, solid nahi:
```css
.glass {
  background: color-mix(in oklab, var(--surface) 64%, transparent);
  backdrop-filter: blur(40px) saturate(140%);
  border: 1px solid color-mix(in oklab, var(--text) 10%, transparent);
  border-radius: 20px;
}
.sidebar { background: color-mix(in oklab, var(--sidebar) 70%, transparent); /* + same blur */ }
body {
  background:
    radial-gradient(60% 50% at 80% 100%, color-mix(in oklab, var(--glow) 55%, transparent), transparent),
    var(--bg);
}
```
Matlab user koi bhi color chune, card / sidebar transparent + blur hi rahenge.

**Rules / guard rails:**
- Color picker ke saath **live preview** (mini dashboard) Branding page pe.
- **Contrast check** (WCAG AA): text vs surface 4.5:1 se kam ho to warning + save block.
- Hover/active/border shades **auto-generate** (`color-mix`) — user sirf base colors deta hai.
- 4–6 **presets** (Ocean Blue default, Emerald, Violet, Sunset, Graphite) + "Reset to default".
- Status colors (success/danger/warning) **fixed** — paise ke context me meaning na badle.
- Theme DB me `brand_settings` table (business_id ke saath). Root layout server pe read karke `<html style="--brand:…">` set kare → **page load pe flash nahi**.
- Agency ka theme uske **clients** ko inherit ho (white-label).
- Figma me bhi yahi variables **Variable Modes** (Default + 2 presets) me banao, taaki Stitch/Figma design aur code same rahe.

**Extra Stitch prompt (Branding page):**
"Branding settings page: logo upload (light/dark), color pickers for primary, background, glow, sidebar, surface, text, muted text; preset swatches row; contrast warning; right side live mini preview of the glass dashboard updating with chosen colors; Save and Reset buttons."

### 5.7 Figma file structure
```
📄 00 Cover
📄 01 Foundations   (colors, type, spacing, radius, effects — Variables)
📄 02 Components    (Button, Input, Select, Badge, StatCard, Table, Chart, Card face, Modal, Drawer, Sidebar...)
📄 03 Auth & Onboarding
📄 04 Core (Dashboard, Wallet, Cards, Transactions)
📄 05 Ads Manager
📄 06 Credit (BizzScore) + Rewards
📄 07 Clients, Portal & Workspace
📄 08 Super Admin
📄 09 Mobile
📄 10 Prototype flows
```

---

## 6. Decisions

| # | Decision | Status |
|---|---|---|
| 1 | Backend bhi Next.js me | ✅ Final |
| 2 | Brand name = **BizzMoney** | ✅ Final |
| 3 | Default colors = reference image, white-label theming, glass fixed | ✅ Final |
| 4 | MVP = Auth, KYB, Dashboard, Wallet, Cards, Transactions (+ minimal Team & Branding) | ✅ Final |
| 5 | Font = **Plus Jakarta Sans** | ✅ Final |
| 6 | Database = **PostgreSQL** (+ Drizzle ORM) | ✅ Final |

| 7 | Styling = Global CSS + CSS Modules + Radix UI, custom SVG icons | ✅ Final |
| 8 | Language = JavaScript | ✅ Final |
| 9 | Har account = agency; agency clients ko cards + credit deti hai; client khud ad accounts jodta hai aur campaigns banata / publish karta hai (white-label client app) | ✅ Final (2026-11-25) |
| 9b | Client sirf invite se (alag KYB nahi); credit agency ke wallet se; campaigns sirf client banata hai, agency read-only | ✅ Final (2026-11-25) |
| 10 | Ads Manager: campaigns yahin se — Meta, Google, TikTok, Pinterest, LinkedIn, Snapchat | ✅ Final (2026-11-25) |
| 11 | BizzScore (300–900, CIBIL jaisa) campaign performance se auto; agency usse client ko credit deti hai; + spend rewards, refer & earn | ✅ Final (2026-11-25) |
| 12 | Hataya: Marketplaces, Accounting module, Ad account request | ✅ Final (2026-11-25) |
| 13 | Budget guard + approval, client billing, auto rules + alerts, creative library | ✅ Final (2026-11-25) |

### Brand: BizzMoney
| Item | Value |
|---|---|
| Name | **BizzMoney** (display me hamesha isi spelling + casing me) |
| Short / monogram | **BM** (app icon, favicon, avatar fallback) |
| CSS global prefix | `bm_` (e.g. `bm_glass`) |
| Package / repo name | `bizzmoney` |
| Env / cookie prefix | `BM_` / `bm_` |
| Email sender | `BizzMoney <no-reply@…>` (domain final hone ke baad) |

**Stitch:** brand name + logo line Section 5.4 ke base prompt me add ho chuki hai.

⚠️ **Launch se pehle check karna hai:**
- Domain: `bizzmoney.com` / `.io` / `.in` available hai ya nahi
- Trademark search: USPTO + India TM registry (class 36 = financial services)
- "BizMoney" / "Biz Money" jaise milte-julte naam pehle se fintech me to nahi
- Social handles: X, LinkedIn, Instagram
