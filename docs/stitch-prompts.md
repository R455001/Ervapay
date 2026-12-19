# BizzMoney — Stitch prompts

Copy-paste ready prompts for Google Stitch. Use them **in order, one prompt at a time**, inside **one Stitch project** so every screen shares the same style.

## How to use

1. Create a new Stitch project → **Web**.
2. Upload the reference dashboard image (dark navy glass UI) with **Prompt 0**. It is a _mood_ reference only — do not ask Stitch to copy its layout or content.
3. Run Prompt 0 (style board). If colors/glass look right, continue. If not, fix them with a follow-up message before going on — everything after depends on it.
4. Run the screen prompts one by one. After each screen, check it and ask for small fixes in a follow-up ("make the sidebar 260px", "use the green only for positive numbers").
5. When a group is done, **Export → Figma**.
6. Stitch's code export is only a reference — the app is coded by hand in CSS Modules.

**Tip:** If a screen starts drifting in style, start the message with: _"Use exactly the same design system, sidebar and top bar as the Dashboard screen."_

---

## Prompt 0 — Style board (send with the reference image)

```
Design system sheet for "BizzMoney", a fintech web app for businesses and ad agencies (wallet, virtual cards, ad spend). Dark mode, 1440px desktop.

Use the attached image only as a mood reference for the dark glass look. Do not copy its layout or content.

Style:
- Background: deep navy #060B26 with large, clearly visible electric-blue (#0075FF) radial glows placed BEHIND the content: a big one centered right-of-middle (~40% intensity), one bottom-left (~28%), a faint one top-left (~16%). The glow must show softly through the glass cards — never only in empty corners.
- Surfaces: translucent dark-navy glass panels (#0B1437 at ~64% opacity, 20–40px background blur, soft shadow 0 8px 32px rgba(0,0,0,0.37)), 20px corner radius, 1px subtle white border at 10% opacity.
- Primary color: electric blue #0075FF. Info cyan #2CD9FF. Positive green #01B574. Negative red #E31A1A. Warning amber #FFB547.
- Text: white #FFFFFF headings, muted grey-blue #A0AEC0 labels.
- Font: Plus Jakarta Sans. Sizes 12/14/16/18/24/32/40. Weights 400, 500, 600, 700.
- Numbers and codes use Plus Jakarta Sans with tabular figures — no monospace font anywhere.
- Form labels: 12px, uppercase, slight letter-spacing, muted color.
- Icons: simple line icons, shown inside 40px electric-blue rounded-square tiles (12px radius) in white.
- Spacing on a 4px grid. Generous padding inside cards (24px).

Show on the sheet:
1. Color swatches with hex values
2. Type scale
3. Buttons: primary (blue), secondary (glass with border), ghost, danger (red) — default, hover, disabled, loading
4. Text input, select, search input, textarea — default, focus (blue ring), error, disabled
5. Checkbox, radio, toggle switch
6. Badges: Active (green), Pending (amber), Failed (red), Frozen (grey-blue), Draft
7. KPI stat card: label, big number, green/red change %, icon tile
8. Table row with avatar/logo, text, amount, status badge, row action menu
9. Tabs, segmented control, date preset chips (Today, 7D, 30D, 90D, Custom)
10. Modal and right-side drawer on glass
11. Toast (success, error)
12. Small charts: gradient area line, thin rounded bars, radial gauge
```

---

## Group A — App shell

### A1 — App shell (sidebar + top bar)

```
Same BizzMoney design system. Empty signed-in app shell, 1440px.

Left sidebar 260px, glass panel, full height:
- Top: "BizzMoney" wordmark with a "BM" monogram in a blue rounded-square tile.
- Nav items with icons: Home (active, highlighted with blue tile), Wallet (expandable: Balance, Funding, Banks), Cards, Transactions, Media Hub (expandable: Overview, Campaigns, Connections, Reporting), Marketplaces, Rewards (expandable: Cashback, Ad credits, Refer & earn), Invoices, Team & access.
- Bottom: small help card "Need help? Check our docs" and the signed-in user (avatar, name, role "Admin", business name).

Top bar: breadcrumb ("Pages / Home") and page title on the left; search box, notifications bell with a dot, settings icon and avatar on the right.

Main area empty with a subtle "Page content" placeholder.
```

---

## Group B — Auth & onboarding

### B1 — Login

```
Same BizzMoney design system. Login screen, no sidebar.

Split layout: left 55% is a large glowing abstract electric-blue artwork (flowing light shapes, no people) with the BizzMoney logo at top and a tagline "Business money, cards and ad spend — in one place." Right 45% is a centered glass card with:
- "Welcome back" heading, "Sign in to your BizzMoney account" subtext
- Email and password inputs (password with show/hide eye)
- "Remember me" toggle and "Forgot password?" link
- Full-width primary "Sign in" button
- "New to BizzMoney? Create an account" link
- Small footer: Terms · Privacy
```

### B2 — Register + email code

```
Same BizzMoney design system and split layout as the Login screen. Two screens:

1. Create account: full name, work email, business name, account type radio cards (Business / Agency), password with strength meter, terms checkbox, primary "Continue" button.
2. Verify email: "Check your inbox" heading, the email address shown, six separate digit boxes for the code, "Resend code in 0:42" text, primary "Verify" button, "Use a different email" link.
```

### B3 — Two-factor setup

```
Same BizzMoney design system. Two-factor authentication setup in a centered glass card (3 steps shown as a small step indicator):
1. Scan QR code with an authenticator app (QR placeholder + manual key with copy button)
2. Enter the 6-digit code
3. Save recovery codes: grid of 10 codes, "Copy" and "Download" buttons, checkbox "I saved my recovery codes", primary "Finish".
```

### B4 — Business verification (KYB) wizard

```
Same BizzMoney design system, app shell without the main nav (only logo and "Save & exit").

Business verification wizard. Left: vertical step tracker with 6 steps — Business details (current), Address, Owners & people, Documents, Additional details, Agreements — each with done/current/upcoming states. Right: glass form card for "Business details": legal business name, DBA, EIN, business type select, industry select, website, phone with country code, incorporation date picker. Footer: "Save draft" secondary and "Continue" primary buttons. Small note at top: "Your progress is saved automatically."
```

### B5 — Documents step

```
Same BizzMoney wizard layout, step "Documents" active.
Upload sections: "Certificate of incorporation", "EIN confirmation letter", "Owner ID (front/back)". Each has a dashed drag-and-drop zone ("Drop file or browse · PDF, JPG, PNG up to 10MB"). Show one uploaded file row with file icon, name, size, green "Uploaded" badge and remove button, and one row uploading with a progress bar.
```

### B6 — Verification in review

```
Same BizzMoney design system. Centered glass card: animated-looking status icon, heading "Your business is under review", text "This usually takes 1–2 business days. We'll email you when it's done." Timeline: Submitted (done, date), Identity check (in progress), Bank account setup (upcoming), Ready to use (upcoming). Secondary button "Contact support".
```

---

## Group C — Core (MVP)

### C1 — Home dashboard (Admin)

```
Same BizzMoney design system, app shell with "Home" active.

Content:
1. Row of 4 KPI cards: Total balance $53,000 (+5.5%), Card spend this month $12,480 (+2.1%), Cashback earned $1,284 (+8%), Active cards 24 — each with an icon tile.
2. Second row: wide welcome card "Welcome back, Alex" with quick actions (Add funds, Issue card, Send invoice) on a glowing abstract blue background; next to it a "Cashback rate" radial gauge card (1.5%); next to it a "Spend by platform" mini card (Meta, Google, TikTok, Amazon with thin bars).
3. Third row: large "Spend overview" gradient area chart (two lines: Card spend, Deposits, Jan–Dec) and a "Cards" bar chart card with 4 small stats below.
4. Fourth row: "Recent transactions" table (merchant logo, merchant, card •••• 4821, date, amount red/green, status badge) and "Activity" timeline list on the right.
```

### C2 — Wallet / Balance

```
Same BizzMoney design system, "Wallet → Balance" active.

Top: big glass balance card "Available balance $53,000.00" with Pending $2,400 and Reserved for cards $8,000, buttons "Add funds" (primary) and "Withdraw" (secondary).
Middle: "Account details" card with bank name, routing number and account number (masked, with eye and copy buttons), account type "Checking". Note: "Use these details for ACH and wire deposits."
Bottom: "Balance history" area chart with date preset chips, and "Recent deposits & withdrawals" table.
```

### C3 — Add funds modal

```
Same BizzMoney design system. Glass modal over the dimmed Wallet page: "Add funds".
Method radio cards: ACH pull from linked bank (1–3 business days), Wire transfer (same day), Card top-up (≈2 business days, 3% fee).
Amount input with $ prefix and quick chips ($1,000 / $5,000 / $10,000), linked bank select (bank logo, •••• 6789), summary box (Amount, Fee, You'll receive, Expected arrival date). Primary "Add $5,000" button, "Cancel" ghost.
```

### C4 — Withdraw modal

```
Same BizzMoney design system. Glass modal "Withdraw funds": destination bank select, amount with "Max" button and available balance hint, note field, summary (Amount, Fee $0, Arrives by date), warning text "Withdrawals can't be cancelled after 5 PM ET". Primary "Withdraw" button.
```

### C5 — Linked banks

```
Same BizzMoney design system, "Wallet → Banks" active.
Grid of linked bank cards: bank logo, bank name, account type and •••• last 4, status badge (Connected / Needs re-login), "Set as default" and menu. A dashed "Link a new bank" card with plus icon. Small security note at the bottom.
```

### C6 — Cards list

```
Same BizzMoney design system, "Cards" active.
Header: title "Cards", subtitle "24 active cards", buttons "Issue card" (primary). Filter bar: search, status chips (All, Active, Frozen, Cancelled), assigned-to select, grid/table toggle.
Grid of virtual card visuals: glossy blue-gradient glass cards with BizzMoney logo, card nickname ("Meta Ads – US"), •••• 4821, expiry, VISA mark; under each card: spent this month vs limit progress bar and status badge. One card shown frozen (desaturated with snowflake badge).
```

### C7 — Issue card modal

```
Same BizzMoney design system. Glass modal "Issue virtual card", two columns: left form (card nickname, assign to team member select, spend limit amount + period select (per day / month / lifetime), allowed merchant categories multi-select chips (Advertising, Software, Travel), card color swatches); right live preview of the card visual updating with nickname and color. Primary "Issue card" button.
```

### C8 — Card detail drawer

```
Same BizzMoney design system. Right-side glass drawer (520px) over the Cards page.
Top: card visual, nickname, status badge, buttons "Freeze" (toggle), "Show details" (reveals number/CVV), menu.
Tabs: About, Transactions, Limits, History. Show "Transactions" tab: list with merchant logo, merchant, date, amount, status. Limits tab preview not needed.
```

### C9 — Transactions

```
Same BizzMoney design system, "Transactions" active.
Filter bar: search, date preset chips + custom range, status select, card select, category select, "Export CSV" secondary button.
KPI strip: Total spent, Total deposits, Refunds, Pending.
Data table: date, merchant (logo + name), card (•••• 4821), category, amount (red for spend, green for credits), status badge, receipt icon, row menu. Pagination at the bottom. One row expanded showing details.
```

---

## Group D — Workspace (MVP-minimal)

### D1 — Team & access

```
Same BizzMoney design system, "Team & access" active.
Table of members: avatar, name, email, role badge (Admin, Sub Admin, Finance, Ad Manager), status (Active / Invited), last active, menu. Button "Invite member" opens a modal: email, role radio cards with one-line descriptions, primary "Send invite".
```

### D2 — Branding settings

```
Same BizzMoney design system, "Settings → Branding" tab.
Left: logo upload (light and dark versions), color pickers with hex inputs for Primary, Background, Glow, Sidebar, Card surface, Text, Muted text; a row of preset swatches (Ocean Blue default, Emerald, Violet, Sunset, Graphite); a contrast warning message example; buttons "Reset to default" and "Save".
Right: live mini preview of the dashboard (sidebar, KPI cards, a chart) using the chosen colors — glass panels stay translucent.
```

---

## Group E — Clients (UI-6)

How BizzMoney works now (REBUILD_PLAN.md §0): every account is an **agency**. The agency invites **clients** (brands), gives each one a **sub-wallet**, **virtual cards** and later **credit**. Clients log in to their **own app** (with the agency's logo and colors), connect their own ad accounts and run their own campaigns. The agency only watches performance.

Rules for every prompt in this group (paste once at the start of the group):

```
Rules for this group: use fictional company and person names only (no real brands as clients). No compliance or security claims (no "SOC2", "FDIC", "bank-grade", "encrypted"). Dates in US format (Nov 25, 2026 or 11/25/2026). Numbers in Plus Jakarta Sans with tabular figures, never monospace. Money going out is shown in white, money coming in in green. Keep the exact same sidebar and top bar as the Home screen.
```

### E1 — Clients list (agency)

```
Same BizzMoney design system, "Clients" active in the sidebar.
Header: "Clients" with a short line "Brands you manage. Give each one a wallet, cards and credit." and a primary "Invite client" button.
KPI strip (4 glass stat cards): Active clients, Total in client wallets, Client card spend this month, Credit in use.
Toolbar: search, status filter (All, Active, Invited, Paused).
Data table: client (logo initials tile + name + contact email), status badge (Active / Invited / Paused), wallet balance, cards (count), spend this month with a small trend, connected ad platforms (small platform icons: Meta, Google, TikTok, Pinterest, LinkedIn, Snapchat), BizzScore (number 300–900 with a colored band chip), row menu (Allocate funds, Issue card, View client). Pagination.
```

### E2 — Invite client (modal)

```
Same BizzMoney design system. Modal "Invite a client" over the Clients page (page blurred behind).
Fields: client company name, contact name, contact email. Section "Starting setup" with: opening allocation amount (money moved from the agency wallet to the client wallet, shows "Agency wallet: $53,000.00 available"), toggle "Issue a first virtual card" with a monthly limit field, and a toggle "Client can invite their own team".
Footer: Cancel and primary "Send invite". A short note: "They get an email to set up their account. Nothing is charged until they spend."
```

### E3 — Client detail (agency view)

```
Same BizzMoney design system, "Clients" active. Breadcrumb BizzMoney / Clients / Northwind Outdoor.
Header: client logo tile, name, status badge, contact, buttons "Allocate funds" (primary) and "Issue card" (secondary), and a menu (Pause client, Remove).
Row of 4 stat cards: Wallet balance, Spend this month, Credit limit / used, BizzScore 742 with band "Good".
Tabs: Overview, Cards, Ad accounts, Campaigns, Billing.
Overview tab: spend vs results chart (spend bars + ROAS line, 30 days), cards issued to this client (small card faces with spent/limit bars), connected ad accounts list (platform, account name, status, payment card •••• 4821, last sync) shown read-only with a note "Clients connect and manage their own ad accounts", recent wallet activity (allocations from the agency in green, card spend in white).
```

### E4 — Allocate funds (modal)

```
Same BizzMoney design system. Modal "Allocate funds to Northwind Outdoor".
Direction toggle: "Add to client" / "Take back to agency". Amount input with quick chips ($1,000, $5,000, $10,000, Custom). From/To summary: Agency wallet $53,000.00 → Client wallet $4,200.00, with balances after the move. Optional note. Primary "Allocate $5,000.00". Info line: "Moves are instant and show in both wallets."
```

### E5 — Client app home (client's own login, white-label)

```
Same glass design system, but this is the CLIENT's app: the sidebar shows the agency's logo (use a made-up agency logo "Apex Growth") and a small "Powered by BizzMoney" line at the bottom. Client sidebar: Home, Wallet, Cards, Ads (Campaigns, Ad accounts, Creatives, Rules, Reports), Credit, Billing, Team.
Home content: welcome line, 4 stat cards (Wallet balance, Credit available, Ad spend this month, ROAS), a "Connect your ad accounts" card with the six platform tiles (Meta, Google, TikTok, Pinterest, LinkedIn, Snapchat) where two are connected, a campaigns summary table (campaign, platform, status, spend, CPA, ROAS), cards from the agency (2 card faces), and a BizzScore card (score gauge 742, band "Good", "Credit limit $15,000 from Apex Growth").
```

---

## Group F — Ads Manager (UI-7, client app)

The **client** builds and publishes campaigns here (REBUILD_PLAN.md §0.3). Six platforms: Meta, Google, TikTok, Pinterest, LinkedIn, Snapchat. Every ad account pays with a BizzMoney card from the agency, and budgets can't go above the client's wallet + credit. The agency only sees results (read-only).

Rules for every prompt in this group (paste once at the start of the group):

```
Rules for this group: this is the CLIENT app — use the same white-label shell as the "Client app home" screen (agency logo "Apex Growth", "Client portal" under it, client sidebar: Home, Wallet, Cards, Ads (Campaigns, Ad accounts, Creatives, Rules, Reports), Credit, Billing, Team; "Powered by BizzMoney" at the bottom; signed-in user Clara Jensen, Northwind Outdoor). Fictional names only. Show platforms as simple neutral letter tiles (M, G, T, P, in, S) with the platform name next to them — no real logos. No claims about AI, automation results or guaranteed performance. Dates in US format, no hardcoded year. Numbers in Plus Jakarta Sans with tabular figures, never monospace. Chart series use blue #0075FF and teal #0EA5C9 only — green / amber / red are for statuses, not data series. Money spent is white, money coming in is green.
```

### F1 — Ad accounts (connect)

```
Same design system, client app, "Ads → Ad accounts" active.
Six platform cards in a grid (Meta, Google, TikTok, Pinterest, LinkedIn, Snapchat). Connected cards show: account name, account ID (last digits), status (Connected / Needs re-login / Payment issue), payment card "•••• 4821 from Apex Growth" with a "Change card" link, last sync time, and a menu (Sync now, Disconnect). Not connected cards show a short line of what you can run there and a primary "Connect" button.
Below: a "Connecting an account" panel with 3 numbered steps — sign in to the platform, choose the ad account, pick which BizzMoney card pays for it.
One card shows the "Needs re-login" state in amber with a "Reconnect" button.
```

### F2 — Campaigns list

```
Same design system, client app, "Ads → Campaigns" active.
Header: "Campaigns" with primary "Create campaign". KPI strip: Spend this month, Conversions, CPA, ROAS.
Toolbar: search, platform filter chips (All + six platforms), status tabs (All, Active, Paused, Draft, In review), date range select.
Tree table with drill-down: Campaign rows expand to Ad group rows, which expand to Ad rows (indented, with a small level label). Columns: name (+ platform letter tile), status badge (Active, Paused, Draft, In review, Rejected), budget (daily or lifetime), spend, results, CPA, ROAS, on/off toggle, row menu (Edit, Duplicate, Pause, Delete draft).
One campaign expanded showing 2 ad groups, one of which is expanded showing 3 ads (one ad "Rejected" with a short reason line). A draft campaign row with a "Continue editing" link. Pagination.
```

### F3 — Campaign builder: campaign step

```
Same design system, client app. Full-width builder page (sidebar still visible) with a left step list: 1 Campaign, 2 Ad group, 3 Ads, 4 Review & publish — step 1 active. Top bar of the builder: campaign name (editable), "Saved as draft" status, "Save & exit" button.
Step 1 form: platform choice (six letter-tile cards, Meta selected), ad account select (shows "Northwind Outdoor US · paid by •••• 4821"), objective radio cards (Sales, Leads, Traffic, Awareness, App installs) with one-line descriptions, campaign budget: toggle Daily / Lifetime, amount input, start and end dates.
Right side: a sticky "Money check" card: Wallet $4,200.00 + credit available $9,900.00 = $14,100.00 available; this campaign's max spend for the period; a green "Within your available funds" line. Footer: Back (disabled) and primary "Continue".
```

### F4 — Campaign builder: ad group step

```
Same design system, same builder, step 2 "Ad group" active (step 1 shows a check and a one-line summary).
Form: ad group name; audience — locations (chips with remove, "Add location" input), age range slider 18–65+, gender (All / Women / Men), interests (chips), "Exclude past customers" toggle; placements — "Automatic (recommended by the platform)" vs "Manual" with checkboxes; schedule — run all the time / set hours; bid strategy select (Lowest cost, Cost cap with an amount).
Right: an "Estimated audience" card with a range "1.2M – 1.5M people" and a short note "Estimate from the platform. Actual reach varies." Below it the same "Money check" card. "Add another ad group" link under the form. Footer: Back, Save draft, Continue.
```

### F5 — Campaign builder: ads step

```
Same design system, same builder, step 3 "Ads" active.
Left: list of ads in this ad group (2 ads, one selected) with "Add ad".
Middle form for the selected ad: format (Single image, Video, Carousel), media picked from the Creative library (thumbnail grid in a small picker with spec badges like "1:1 · 1080×1080 ✓" and one "9:16 · too small" warning), primary text with character counter, headline, description, call-to-action select (Shop now, Learn more, Sign up), website URL, UTM parameters (collapsible).
Right: live ad preview in a neutral phone frame — "Feed" / "Stories" switch — showing the ad as it will look. Footer: Back, Save draft, Continue.
```

### F6 — Campaign builder: review & publish

```
Same design system, same builder, step 4 "Review & publish" active.
Summary cards: Campaign (platform, account, objective, budget, dates), Ad groups (count, audiences in one line each), Ads (thumbnails, 2 ads).
"Checks" list with status icons: Ad account connected ✓, Payment card active ✓, Budget within available funds ✓, Creative specs ✓, one amber warning "Headline is longer than 40 characters — may be cut off on mobile".
Approval note: "Budget above $5,000 needs approval from your admin" with the approver's name, and a secondary "Request approval" button.
Footer: Back, Save draft, primary "Publish to Meta". Small line: "Meta reviews ads before they run — usually within 24 hours."
```

### F7 — Creative library

```
Same design system, client app, "Ads → Creatives" active.
Header with "Upload" primary button and a storage line ("1.2 GB of 5 GB used").
Filters: search, type (Images, Videos), ratio (1:1, 4:5, 9:16, 16:9), "Used in campaigns" toggle.
Grid of media cards: thumbnail, name, type + duration for video, size and ratio, spec badges per platform (small letter tiles with ✓ or a warning), "Used in 3 ads". One card selected showing a side panel: large preview, details, where it is used, buttons Download, Replace, Delete (disabled because it's used).
An upload in progress card with a progress bar.
```

### F8 — Rules & alerts

```
Same design system, client app, "Ads → Rules" active.
Header "Rules" with primary "Create rule". Short line: "Rules check your campaigns every hour and act for you."
List of rule cards: name, plain-language sentence ("If CPA is above $30 for 3 days, pause the ad group"), applies to (campaigns / platforms), status toggle, last run "2h ago · 1 ad group paused", menu.
Example rules: pause on high CPA, raise budget 10% when ROAS > 3 (with a max), alert when wallet balance below $1,000, alert on card decline, alert when an ad is rejected.
Right drawer (open) "Create rule": IF (metric select, operator, value, time window) THEN (action select: Pause, Change budget by %, Send alert), apply to, notify (email / in-app), and a preview sentence of the rule.
Activity log panel at the bottom: time, rule, what it did, undo link.
```

### F9 — Reports

```
Same design system, client app, "Ads → Reports" active.
Toolbar: date range, compare to previous period toggle, platform filter, breakdown select (Platform, Campaign, Ad group, Day), "Export CSV".
KPI row with change vs previous period: Spend, Impressions, Clicks, CTR, Conversions, CPA, ROAS.
Charts: spend over time (bars, blue) with ROAS line below it on its own axis (teal), and a "Spend by platform" horizontal bar list.
Table by the chosen breakdown with totals row: name, spend, impressions, clicks, CTR, conversions, CPA, ROAS.
```

### F10 — Agency: Ads overview (read-only)

```
Same BizzMoney design system, AGENCY app (BizzMoney shell, "Ads → Overview" active, user Alex Vance).
Header: "Ads across your clients" with a note "Clients run their own campaigns. You see results here."
KPI row: Client ad spend this month, Conversions, Blended CPA, Blended ROAS.
Table of clients: client, platforms (letter tiles), active campaigns, spend, CPA, ROAS, trend sparkline, alerts count (e.g. "2 rejected ads"), link "View client".
Side panel "Needs attention": rejected ads, accounts needing re-login, campaigns paused by rules — each with the client name.
```

---

## Group G — Credit + Rewards (UI-8)

**BizzScore** is a 300–900 credit score worked out every day from the client's ad results (REBUILD_PLAN.md §0.2). Bands: Building (below 550), Fair (550–649), Good (650–749), Excellent (750+). The **agency** lends from its own wallet to its clients; the score suggests a limit, the agency decides. Credit can only be spent on the client's ad cards, and it's repaid automatically from the client's wallet.

Rules for every prompt in this group (paste once at the start of the group):

```
Rules for this group: fictional names only; platforms as their names (no logos). Never call it a "loan" — it's "credit". No interest-rate, APR or approval promises ("instant approval", "guaranteed", "no credit check"). No claims about AI or machine learning. Dates in US format, no hardcoded year. Numbers in Plus Jakarta Sans with tabular figures, never monospace. Chart series use blue #0075FF and teal #0EA5C9 only; green / amber / red only for statuses and score bands. Money coming in is green, money going out is white.
G1–G2 are the CLIENT app (white-label shell as on "Client app home": Apex Growth logo + "Client portal", Clara Jensen of Northwind Outdoor). G3–G5 are the AGENCY app (BizzMoney shell with Home, Wallet, Cards, Transactions, Clients, Ads, Credit, Rewards, Team & Access; user Alex Vance).
```

### G1 — BizzScore (client)

```
Client app, "Credit" active, page "Your BizzScore".
Hero: a large half-ring gauge from 300 to 900 with the score 742 in the middle, band chip "Good", "Updated today", and "8 points to Excellent".
"What makes your score" list — 6 factors, each with its weight, a short bar for how you're doing, and one plain sentence: On-time repayments (30%) "All 6 repayments on time", Campaign results (25%) "ROAS 3.0×, steady for 8 weeks", Steady spend (15%) "Spend stayed within ±20% each week", Credit use (15%) "34% of your limit used — under 50% helps", Ad account health (10%) "1 rejected ad this month", Account age (5%) "Client for 7 weeks".
"Score history" line chart (blue) for 6 months with the band zones shaded very lightly.
"How to raise it" card with 3 tips. Small footer note: "Your agency sees this score and uses it to set your credit limit."
```

### G2 — Credit (client)

```
Client app, "Credit" active, tab "Credit" next to "BizzScore".
Top row: Credit limit $15,000 (from Apex Growth), Used $5,100, Available $9,900, Next auto-repayment "$1,700 on Dec 1 from your wallet".
A usage bar (used vs available). Callout: "Credit only works on your ad cards. Repayments come out of your wallet automatically."
Repayment schedule table: due date, amount, status (Scheduled / Paid / Late) — one Paid row, two Scheduled.
Activity table: date, type (Used on card •••• 4821 / Repayment / Limit changed by Apex Growth), amount, balance after.
Button "Ask for a higher limit" opening a small modal: new limit amount, reason, note that the agency decides.
```

### G3 — Credit policy + client limits (agency)

```
Agency app, "Credit" active, page "Client credit".
KPI row: Credit given (total limits) $98,000, In use $19,600, Repaid this month $12,300, Overdue $0.
"Your credit rules" card: minimum BizzScore to get credit (Select: 550 / 650 / 750), limit = score band × average monthly spend (show the table: Excellent 1.5×, Good 1×, Fair 0.5×, Building none), auto-approve suggested limits up to $10,000 (toggle + amount), fee on credit used (% per month), repayment cycle (Weekly / Monthly), funds come from "Apex Growth wallet — $53,000 available".
Clients table: client, BizzScore + band chip, suggested limit, current limit, used (bar), next repayment, status (On track / Late / Paused), row action "Set limit" and "Pause credit".
One row shows "Suggested $27,700 — above your auto-approve limit" with an "Approve" button.
"Set limit" modal (open): client name, score, suggested limit with why ("Good · avg spend $18,450 × 1"), limit input, effective date, note.
```

### G4 — Spend rewards (agency)

```
Agency app, "Rewards → Cashback" active.
Hero: this month's cashback $1,284.50 with tier progress — tiers by total client ad spend: Starter 0.5% (under $25k), Growth 1% ($25k–$75k), Scale 1.5% ($75k+); current "Scale", spend this month $84,220.
Earned vs pending (pending becomes available after the card payments settle, ~30 days).
"Redeem" card: choose Ad credits (to a client or yourself) or Cash to wallet, amount, primary button.
History table: month, client spend, tier, cashback, status (Pending / Available / Redeemed), download statement.
"Share with clients" setting: pass X% of cashback to each client as ad credits (toggle + percent).
```

### G5 — Refer & earn (agency)

```
Agency app, "Rewards → Refer & Earn" active.
Referral link with Copy button and share buttons (Email, LinkedIn as text buttons, no logos).
How it works in 3 steps: share your link → the agency signs up and verifies → you both get $500 in ad credits after their clients spend $10,000.
Stats: Invited 6, Signed up 3, Rewarded 1, Credits earned $500.
Referrals table: agency name, invited on, status (Invited / Signed up / Verifying / Spending), progress bar to $10,000 spend, reward status.
Small fine print: rewards are ad credits, they expire after 12 months, and fraud is checked before paying.
```

## Group H — Super Admin (UI-8)

BizzMoney's own team. Separate shell: logo "BizzMoney Admin" with a red "Internal" badge; nav: Overview, Agencies, KYB review, Clients, Credit, Payments, Logs, Settings. User: Priya Raman (Ops).

### H1 — Admin overview

```
Super Admin shell, "Overview" active.
KPI row: Agencies (active / in review), Clients, Money in wallets, Card spend this month, Credit outstanding, Cashback owed.
Charts: card spend per day (blue bars, 30 days) and new agencies per week (teal line).
"Needs action" list: KYB applications waiting (with age), payments failed, agencies with overdue client credit, webhook failures.
Recent activity feed.
```

### H2 — KYB review

```
Super Admin shell, "KYB review" active.
Queue table: agency, submitted, waiting time, risk flags (chips like "New domain", "PO box address", "Name mismatch"), assigned to, status (New / In review / Waiting on agency / Approved / Rejected).
Right drawer open for one application: business details, owners (with ownership %, ID status), documents with preview thumbnails and "Matches / Doesn't match" toggles, checks list (address verified, EIN matches IRS letter, owner IDs verified), internal notes, and actions: Approve, Ask for more info (with message), Reject (with reason).
```

### H3 — Agencies + agency detail

```
Super Admin shell, "Agencies" active.
Agencies table: agency, owner, status, clients, wallet balance, card spend this month, credit given to clients, plan, joined.
Detail page for one agency: header with status and actions (Freeze account, Change plan, Impersonate as read-only), tabs Overview, Clients, Cards, Ledger, Credit, Activity. Overview shows balances, limits, fees, recent ledger entries and the KYB record.
```

### H4 — Logs

```
Super Admin shell, "Logs" active, tabs: API calls, Webhooks, Emails.
API calls table: time, provider (Stripe, Plaid, Meta, Google, TikTok, Pinterest, LinkedIn, Snapchat), endpoint, status code chip, latency, agency. Filters: provider, status (2xx / 4xx / 5xx), agency, time range.
Right drawer: request and response bodies in a readable code view (Plus Jakarta Sans for labels; code area may use a code font), headers, and "Retry" for failed webhooks.
```

---

## Groups I–P — Full VyrePay scope (UI only, plan change 2026-12-18)

These bring back every VyrePay module that v2 had dropped or left for later (REBUILD_PLAN.md §0.9). Every screen is still **UI only on demo data**.

Rules for every prompt in these groups (paste once at the start of each group):

```
Same BizzMoney design system, sidebar and top bar as the Dashboard screen. Fictional names, emails, banks and stores only; platforms and marketplaces as their names (no logos). No compliance or security claims (no "SOC2", "bank-grade", "FDIC insured"). Dates in US format, no hardcoded year. Numbers in Plus Jakarta Sans with tabular figures, never monospace. Chart series use blue #0075FF and teal #0EA5C9 only; green / amber / red only for statuses. Money coming in is green, money going out is white.
Agency app shell: BizzMoney logo; nav Home, Wallet (Balance, Funding, Banks, Crypto, Deposits), Cards, Transactions, Accounting (Invoices, Recurring, Ledger, Settings), Clients, Ads, Marketplaces, Credit, Rewards, Team & Access, Settings; user Alex Vance of Apex Growth Media.
```

## Group I — Home by role

### I1 — Home (Finance)

```
Agency app, "Home" active, user Sarah Lin with role "Finance".
KPI row: Cash in this month, Cash out this month, Open invoices (amount + count), Wallet balance.
"Cash in vs cash out" chart for 12 months (blue = in, teal = out, thin rounded bars).
"Upcoming invoices" list: client, invoice #, due date, amount, status chip (Due soon / Overdue / Paid).
"Ledger summary" card: by category (Ad spend, Software, Payroll, Transfers) with small bars.
"QuickBooks sync" card: Connected · last synced 12 min ago · 3 items need a category, button "Review".
Recent transactions table (5 rows).
```

### I2 — Home (Ad Manager)

```
Agency app, "Home" active, user Omar Haddad with role "Ad Manager" (can see cards and ads, not the wallet).
KPI row: Ad spend this month, ROAS, Active campaigns, Cards with low balance.
"Spend by platform" horizontal bars: Meta, Google, TikTok, Pinterest, LinkedIn, Snapchat.
"Top campaigns" table: campaign, client, platform, spend, ROAS, status.
"My cards" strip: 3 small card faces with remaining limit bars and a "Request more" link.
"Needs attention" list: card declined, campaign rejected, ad account disconnected.
```

## Group J — Accounting

### J1 — Invoices

```
Agency app, "Accounting → Invoices" active.
KPI row: Outstanding, Overdue, Paid this month, Average days to pay.
Tabs: All, Draft, Sent, Overdue, Paid.
Filters: search (customer or invoice #), status, customer, date range. Button "New invoice".
Table: invoice #, customer, issue date, due date, amount, status chip (Draft / Sent / Viewed / Overdue / Paid / Void), row menu (View, Send reminder, Duplicate, Mark as paid, Void).
```

### J2 — Invoice editor

```
Agency app, "Accounting → Invoices", page "New invoice", two columns.
Left: customer select (with "Add customer"), invoice # (auto), issue date, due date (Net 15 / Net 30 / custom), line items table (description, qty, rate, amount, remove), "Add line", discount, tax %, notes, payment methods to accept (ACH, Card +3%, Wire) as toggles, "Make this recurring" toggle.
Right: live preview of the invoice on a white paper sheet (agency logo, addresses, items, totals, "Pay online" button).
Footer: Save draft, Preview email, Send invoice.
```

### J3 — Recurring invoices

```
Agency app, "Accounting → Recurring" active.
Table: customer, schedule (Monthly on the 1st / Every 2 weeks), next invoice date, amount, invoices sent, status (Active / Paused / Ended), actions (Edit, Pause, End).
Right drawer open for one schedule: frequency, start and end, template line items, auto-send toggle, auto-charge saved payment method toggle, history of sent invoices.
```

### J4 — Accounting ledger + QuickBooks

```
Agency app, "Accounting → Ledger" active.
Top: QuickBooks status bar (Connected to "Apex Growth Media LLC" · last sync 12 min ago · Sync now).
Filters: search merchant, type (Card / Transfer / Invoice payment / Fee), status, date, "Needs category" toggle.
Table: date, merchant or description, type, category select (inline), QuickBooks account, receipt icon, amount, sync status (Synced / Needs category / Error).
Right drawer: transaction details, category + class, memo, receipt preview, sync history.
```

### J5 — Invoice settings

```
Agency app, "Accounting → Settings" active, tabs: Branding, Defaults, Payment methods, Emails.
Branding: logo, accent color, footer text, live mini preview.
Defaults: payment terms, invoice number prefix + next number, tax rate, notes, receivable account.
Payment methods: ACH (free), Card (+3% passed to customer toggle), Wire — each with on/off.
Emails: invoice email and reminder email previews, reminder schedule (3 days before, on due date, 7 days after).
```

### J6 — Public pay page

```
Public page (no sidebar), agency branding at the top: "Invoice INV-1042 from Apex Growth Media".
Left: invoice summary (items, totals, due date, Download PDF).
Right: glass payment card with tabs "Bank (ACH)" and "Card (+3%)": for ACH, account holder name, routing and account inputs; for card, card fields. Total to pay, primary "Pay $4,250.00", note "Payments are processed by BizzMoney".
Also show the paid state: big green check, "Paid on Dec 3", receipt download.
```

## Group K — Marketplaces

### K1 — Marketplaces overview

```
Agency app, "Marketplaces" active, tabs: Overview, Orders, Inventory, Connections.
KPI row: GMV, Orders, AOV, Net revenue (each vs last period).
"Order momentum" area chart (30 days). "Marketplace performance" table: store, marketplace (Shopify / Amazon), orders, GMV, refunds, last sync.
"Low stock" list with Out of stock chips.
```

### K2 — Orders

```
Marketplaces, "Orders" tab.
Filters: search order #, store, status (Paid / Fulfilled / Refunded / Cancelled), fulfillment, date. Button "Export orders".
Table: order #, date, store, customer, items, total, payment status, fulfillment status.
Right drawer: line items, shipping, payment, timeline.
```

### K3 — Inventory

```
Marketplaces, "Inventory" tab.
Table: product with thumbnail, SKU, store, in stock, reserved, days of cover, status chip (In stock / Low / Out of stock).
Filters and a summary strip: SKUs, Low stock, Out of stock, Stock value.
```

### K4 — Connections

```
Marketplaces, "Connections" tab.
Cards for Shopify and Amazon Seller: connected stores with status (Connected / Needs re-login / Syncing), last check, data pulled (Orders, inventory), Disconnect.
"Connect Shopify" modal open: store URL input, what we read (orders, products, inventory), Continue.
```

## Group L — Crypto funding

### L1 — Stablecoin setup

```
Agency app, "Wallet → Crypto" active, page "Set up stablecoin deposits".
Vertical step tracker: Business details → Ownership → Compliance → Documents → Review.
Current step "Ownership": owners list with name, title, ownership %, ID status; "Add owner" form.
Right note card: "Deposits arrive as USD in your wallet after conversion. Processing by a partner." (no partner logo).
```

### L2 — Crypto deposits

```
Agency app, "Wallet → Crypto" active, after setup.
Deposit card: choose coin (USDC / USDT) and network (Ethereum, Solana, Polygon), deposit address with Copy and QR, warning "Send only USDC on Ethereum to this address".
Stats: Received this month, Pending, Average arrival time.
Deposits table: time, coin, network, amount, USD credited, fee, status (Confirming 8/12 / Credited / Failed), tx hash (shortened, copy).
```

## Group M — Wallet, cards and agency money extras

### M1 — Settlement calendar

```
Agency app, "Wallet → Funding", section "Settlement calendar".
Month calendar: each day shows money arriving (ACH, Card top-up, Crypto, Credit repayment) as small chips with amounts; US bank holidays marked "Bank holiday — no ACH".
Side list: next 7 days of expected arrivals, and a callout "Fund before Dec 24 — banks are closed Dec 25".
```

### M2 — Card top-up and return funds

```
Two modals on the Cards page.
"Top up card": card picker (face + remaining), amount with chips, source (Wallet balance $53,000), new limit preview.
"Return funds to wallet": card, unused balance $1,240, amount with MAX, note "Funds go back to your wallet right away".
```

### M3 — Unidentified deposits

```
Agency app, "Wallet → Deposits" active.
KPI row: Total received, Needs review, Assigned, Kept as agency money.
Table: received date, from (sender name + bank), account, amount, status (Needs review / Assigned / Kept), action "Assign".
"Assign deposit" modal: pick client, or "Keep as agency money"; note (e.g. "Confirmed with them by phone").
```

### M4 — Ad credits

```
Agency app, "Rewards → Ad credits".
KPI row: Total allocated, Applied, Remaining.
Table: client, allocated, used, remaining (bar), last allocated, expiry.
"Allocate ad credits" modal: client, amount, from (cashback balance), note.
```

### M5 — Ad account mapping

```
Agency app, "Clients → Ad account mapping".
Table: ad account (platform + account id), business center, client select, card, mapping status chip (Auto-mapped / Manual / Unmapped / Unsaved).
Filters: platform, status. Sticky footer "3 unsaved changes · Save".
```

## Group N — Media extras

### N1 — Campaign health

```
Agency app, "Ads → Health".
KPI row: Average health, Excellent, Good, Needs attention, Critical.
Table: campaign, ad account, platform, client, spend, revenue, ROAS, creative decay %, health score with chip.
Expanded row: why the score is low (e.g. "CTR down 38% in 7 days", "frequency 6.2").
```

### N2 — Performance intelligence + Vortex rules

```
Agency app, "Credit → Vortex".
Top: risk indicators per client: Blended ROAS, Composite risk score, Creative decay, Stability index, Spend without purchases, Top campaign share — each a small card with trend.
"Vortex rules" list: rule sentence ("If Meta – Fall Sale ROAS drops below 1.5 for 2 days → lower credit limit 20% and send SMS alert"), status toggle, last fired.
"Create Vortex rule" drawer: campaign or platform, metric, condition (Exceeds / Drops below / Changes by / Equals), value, timeframe, actions (Pause campaign, Lower limit, Freeze card, Send SMS / email).
```

### N3 — Request ad account

```
Agency app, "Ads → Accounts", modal "Request an ad account".
Platform choice (Meta, Google, TikTok, Snapchat), client, business name, website, time zone, currency, expected monthly spend, landing page URL, notes.
Right: what happens next (review 1–3 business days, you'll get the account id by email).
Plus a "Requests" table: platform, client, submitted, status (Submitted / In review / Approved / Rejected with reason).
```

## Group O — Settings extras

### O1 — Developer

```
Agency app, "Settings → Developer".
API key card: masked key, Reveal, Copy, Regenerate (with confirm), created date, last used.
Webhooks: endpoint list (URL, events, status), "Add endpoint" modal (URL, event checkboxes: card.authorization, transfer.completed, invoice.paid…), signing secret (reveal / rotate), "Send test event".
Delivery history table: time, event, endpoint, response code chip, duration, Retry.
```

### O2 — Integrations

```
Agency app, "Settings → Integrations".
Cards grouped: Accounting (QuickBooks), Ad platforms (6), Marketplaces (Shopify, Amazon Seller), Notifications (Slack).
Each card: name, what it does in one line, status (Connected / Not connected / Needs re-login), Connect / Manage.
```

## Group P — Super Admin extras

Same Super Admin shell as Group H, nav adds Leads, Onboarding, Billing profiles, Ad credits, QuickBooks.

### P1 — Leads

```
Super Admin, "Leads".
Table: received, full name, work email, business, website, monthly ad spend, main platforms, partner type (Agency / Brand / Enterprise), email alert status (Sent / Pending / Failed).
Filters + search. Right drawer with the form answers and the message.
```

### P2 — Incomplete onboarding

```
Super Admin, "Onboarding → Incomplete".
KPI row: In onboarding, Action needed, Rejected.
Table: business, registered, last activity, Business KYB (Provided / Partial / Not provided), Bank documents, payments provider status, action "Send reminder" (confirm modal).
Tab "Crypto onboarding": same layout for stablecoin applications, with drawer: details, owners, documents, Approve / Reject.
```

### P3 — Billing profiles

```
Super Admin, "Billing profiles".
Cards: Default profile, profiles in use, not in use.
Table: name (Standard / Premium / Enterprise), accounts assigned, transaction rates (card %, ACH outbound $, wire outbound $, crypto %), last updated, actions.
Edit drawer with every rate and "Assign to agencies".
```

### P4 — Ad credits (platform)

```
Super Admin, "Ad credits".
"Add credits" form: select business, amount, remarks.
Table of allocations: business, amount, allocated on, by, remarks; KPI row with total allocated, applied, remaining.
```

### P5 — QuickBooks (platform)

```
Super Admin, "QuickBooks".
BizzMoney's own QuickBooks company: status Connected, company name, last sync, Sync now.
Table of agencies using QuickBooks: agency, company, status, last sync, errors count, View errors drawer.
```

---

## Group Q — Home dashboard for every role (2026-12-19)

One Home per demo role (the Role dropdown in the app). **Built only from the data VyrePay's API returns** (`VyrePay/frontend/src/pages/admin/home`, `super-admin/dashboard`), and every role sees only what its VyrePay permission preset allows — a section the role can't use is **left out, not greyed out**. These replace C1, I1, I2, E5 and H1 as the Home designs.

Where the data comes from:

| Home section                     | VyrePay API                                                                                                                                | Shown when                                        |
| -------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------- |
| Header "Cashback accrued" button | `cashback/dashboard` (this month's earned)                                                                                                 | `cashback.view`                                   |
| Header "Move money" menu         | — (opens Add funds / Send money)                                                                                                           | `va.fund` and/or `va.withdraw`                    |
| Overview — Balance tab           | `virtual-accounts` (balance, allocated, outstanding), `financial-dashboard/summary?tab=balance` (daily history), `bridge/deposits/summary` | `va.view`, never for a client                     |
| Overview — Card spend tab        | `financial-dashboard/summary?tab=spend` (daily net spend, last 7 days) + `cashback/dashboard`                                              | `card.view`                                       |
| Transactions feed                | `virtual-accounts/cards/activity`                                                                                                          | `card.view`                                       |
| Cards                            | cards list (closest to limit first)                                                                                                        | `card.view`; "Create card" needs `card.issue`     |
| Cashback                         | `cashback/dashboard` + `cashback/summary` (agency: `agency/cashback/summary`)                                                              | `cashback.view`; "Redeem" needs `cashback.redeem` |
| Super Admin Home                 | `users/onboarding/incomplete`, `users/onboarding/completed`, `users/onboarding/bridge`, `bank-reviews`, `api-logs`                         | super_admin                                       |

Role presets (VyrePay `utils/permissions.js`): **Admin** everything · **Sub Admin** everything except withdraw, open accounts, issue/edit cards · **Finance** view wallet, cards (freeze, reveal), cashback view, invoices, QuickBooks — no add funds, no withdraw · **Ad Manager** view wallet, cards (freeze, reveal), cashback view, ad platforms. Finance and Ad Manager therefore get the same Home sections; only the default tab differs (UX).

Paste once at the start of the group:

```
Same BizzMoney design system, sidebar and top bar as the Dashboard screen. Fictional names, emails, banks and stores only; ad platforms as their names (no logos). No compliance or security claims. Dates in US format, no hardcoded year. Numbers in Plus Jakarta Sans with tabular figures, never monospace. Chart series use blue #0075FF and teal #0EA5C9 only; green / amber / red only for statuses. Money coming in is green, money going out is white.
Home is ONE layout for every role. It only shows sections the role can use — a section is left out, never greyed out — and the remaining sections close the gap (no empty holes).
The layout, top to bottom:
A. Page header: "Good afternoon, <first name>" on the left. On the right: a secondary button "Cashback accrued $1,284" with a small gold coin, and a primary "Move money ▾" button whose menu has "Send money — ACH to your linked bank", "Add funds — Wire, ACH, USDC or USDT" and a disabled "Internal transfer — Coming soon".
B. Overview card (8 of 12 columns): a tab switch "Balance | Card spend", range chips (1 Week, 1 Month, 3 Months, 1 Year, This Week, This Month, This Quarter, This Year), a big headline figure (dollars large, cents smaller and quieter), a daily area chart (hovering a day shows that day's figure in the headline), and a row of figures under the chart, each with a one-line note:
   Balance tab — In your wallet ("Everything you have on deposit"), Set aside for cards ("Loaded onto cards and not spent yet"), Free to allocate ("What you can load onto cards or pay out today"), Awaiting funds ("1 crypto deposit on its way", links to the deposits list).
   Card spend tab — Spent on cards ("Settled card spend in the last 3 months"), Last 7 days ("Settled card spend, today included"), Earned back ("Cashback on this spend").
C. Transactions feed (4 of 12 columns, same height as the Overview, scrolls inside): grouped under day headings ("Today, Dec 18", "Yesterday", "Dec 15"); each row has a merchant/transfer mark, title (e.g. "Meta Ads", "Funds Added — Northwind Bank", "Cashback Redeemed"), the card or source on the second line, and the amount (incoming green with +). Unsettled rows are quieter with a "Pending" label. Link "View ledger".
D. Cards (full width): title with "18 active of 24", a search box (card, holder, platform), a list of the 5 cards closest to their limit: card face thumbnail, card name and •••• last 4, holder, platforms it pays (Meta, Google…), spent / limit with a progress bar, status (Active / Frozen). "View all cards" link and, if allowed, a "Create card" button. Clicking a card opens the card drawer.
E. Cashback (full width): month select (last 12 months), list of the top platforms this month (platform, spend, cashback earned, rate %), and a summary column: Spent this month, Earned back, Average rate, Redeemable now (current month only). Button "Open rewards".
```

### Q1 — Agency · Admin (Alex Vance)

```
Agency app (Apex Growth Media), user Alex Vance, role "Admin". Show EVERY section A–E.
Header: Cashback accrued + Move money (all three menu items).
Overview opens on the Balance tab.
Cards list has an extra "Client" line on each card (the client it is assigned to, e.g. "Northwind Outdoor") and the search also finds clients; "Create card" is shown.
Cashback shows "Redeemable now $640" with a "Redeem" action in the rewards drawer.
```

### Q2 — Agency · Sub Admin (Sarah Chen)

```
Agency app, user Sarah Chen, role "Sub Admin". Same Home as the Admin with these differences (her role can't withdraw or issue cards):
- "Move money" menu has only "Add funds" (and the disabled Internal transfer) — no Send money.
- No "Create card" button in Cards; the list and the drawer still open.
Everything else (Overview with Balance tab, Transactions, Cards with the Client line, Cashback with Redeem) stays.
```

### Q3 — Agency · Finance (Maya Patel)

```
Agency app, user Maya Patel, role "Finance". Her role can view the wallet but not move money, can view and freeze cards, and can view cashback but not redeem it.
- Header: only "Cashback accrued" — no Move money button.
- Overview opens on the Balance tab (money first for Finance).
- Transactions feed and Cards (Client line, no Create card) as usual.
- Cashback section without "Redeemable now" actions; the rewards drawer shows the statement only.
```

### Q4 — Agency · Ad Manager (Omar Diaz)

```
Agency app, user Omar Diaz, role "Ad Manager". Same permissions on Home as Finance (view wallet, view/freeze cards, view cashback), but his job is ad spend:
- Header: only "Cashback accrued" — no Move money.
- Overview opens on the Card spend tab; the Balance tab is still there.
- Cards list sorted by closest to limit, with platforms shown prominently; no Create card.
- Cashback: top platforms first (Meta, Google, TikTok…), statement only, no redeem.
```

### Q5 — Business · Admin (Nina Brooks)

```
Business app (Brightline Goods Co. — a normal business, not an agency), user Nina Brooks, role "Admin". Same as the Agency Admin Home (all sections A–E, Move money with all items, Create card, Redeem) except:
- No "Client" line on cards and no client search — a business has no clients.
- No agency or client wording anywhere.
```

### Q6 — Business · Sub Admin (Leo Park)

```
Business app (Brightline Goods Co.), user Leo Park, role "Sub Admin". Same as the Business Admin Home except: Move money has only "Add funds", and there is no "Create card".
```

### Q7 — Business · Finance (Ivy Chen)

```
Business app (Brightline Goods Co.), user Ivy Chen, role "Finance". Same as the Agency Finance Home (Cashback accrued only, no Move money, Balance tab first, no Create card, no redeem) without any client lines.
```

### Q8 — Business · Ad Manager (Raj Mehta)

```
Business app (Brightline Goods Co.), user Raj Mehta, role "Ad Manager". Same as the Agency Ad Manager Home (no Move money, Card spend tab first, platforms prominent on cards and cashback, no Create card, no redeem) without any client lines.
```

### Q9 — Client (Clara Jensen · Admin, Ben Okafor · Campaign manager)

```
CLIENT app (white-label): sidebar shows the agency logo "Apex Growth" and a small "Powered by BizzMoney" line at the bottom. Client: Northwind Outdoor. User Clara Jensen, role "Admin".
A client holds no account of its own, so:
- Header: "Cashback accrued" only — no Move money.
- Overview has ONLY the Card spend view (no Balance tab, no tab switch): Spent on cards, Last 7 days, Earned back.
- Transactions feed: the client's own card spend and refunds.
- Cards: the cards Apex Growth assigned to this client ("Assigned by Apex Growth"), no Create card.
- Cashback: statement only, no redeem.
Ben Okafor ("Campaign manager") gets the same Home — show his name in the sidebar as a second variant.
```

### Q10 — Super Admin (Priya Raman)

```
Super Admin shell: logo "BizzMoney Admin" with a red "Internal" badge. Nav: Overview, Agencies, KYB review, Clients, Credit, Payments, Logs, Settings. User Priya Raman, role "Super Admin". "Overview" active. There is no stats endpoint, so every figure is a count from the review lists.
1. Header "Good afternoon, Priya".
2. Row of 5 link tiles (each opens its page): Live accounts, In onboarding, Stripe action needed, Banks to review, Bridge to review.
3. "Sign-ups" bar chart with range chips (Today, Last 7 days, Last 30 days, Last 3 months, Last 6 months): bars per hour / day / week, each bar split by where the business is now (Live, Onboarding, In review, Rejected).
4. "Onboarding funnel" list: each wizard step with how many businesses stopped there (bar + share %), then "Submitted, in review" and "Rejected".
5. "Needs attention" list: Stripe asking for something, bank accounts waiting for a decision, onboarding that stopped moving — status shown as a dot + label, each row opens the item.
6. "Provider calls" small chart: calls per day for the last 7 days to Stripe, QuickBooks, Bridge and Plaid.
```

For this group also send the states prompt below (empty, loading skeleton, error with retry) and ask for the **mobile (390px)** version of Q1, Q4 and Q9.

---

## States to ask for at the end of each group

```
For the screens in this group, also show: empty state (friendly illustration + one action), loading skeleton, error state with retry, and the mobile (390px) version with the sidebar as a slide-in drawer.
```
