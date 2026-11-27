# Spruce CRM — web UI

React 19 + Mantine 9.7.2 + Tailwind CSS 4 front end for the CRM, sales and marketing modules.
This is a UI prototype with in-memory sample data (`src/data/mock.ts`); there is no backend yet.

## Run it

```bash
cd web
npm install
npm run dev        # http://localhost:5173
npm run build      # type-check + production build
```

## Screens

| Area | Route | What it shows |
| --- | --- | --- |
| Core | `/` | Home: open pipeline, tasks, deals closing this month, pipeline movement |
| Core | `/contacts`, `/contacts/:id` | Contact list with saved views, filters, bulk actions; contact record with timeline and deals |
| Core | `/companies`, `/companies/:id` | Company list (table or cards); account page with people, deals and timeline |
| Core | `/customers`, `/customers/:id` | Existing customers (B2B): revenue trend, last and next expected order, outstanding and overdue invoices, credit; record with orders, invoices, agreements, account plan and product whitespace |
| Sales | `/partners`, `/partners/:id` | Referral and reseller partners: leads referred, sourced pipeline and revenue, commission; partner record with their leads, deals and customers |
| Core | `/activities` | Team timeline, tasks grouped by due date, quick log |
| Sales | `/leads` | Lead inbox, fit + engagement score, convert to contact, company and deal |
| Sales | `/pipeline` | Drag-and-drop Kanban board with weighted totals, table view, deal side panel |
| Sales | `/quotes` | Quote list and editor: catalog lines, discounts, tax, totals |
| Sales | `/forecast` | Won, commit and best case against quota, by month and by rep |
| Sales | `/orders`, `/orders/:id` | Confirmed orders from Order confirmed to Paid: lines, delivery, invoice, payments as events; record a payment |
| Sales | `/projects` | Portfolio of project orders: phases, hours against budget, billed vs value, next milestone, health |
| Sales | `/products` | Catalog of products and services (kind, billing, unit, stock or booking lead time), volume tiers, margin; price books per partner, region or industry |
| Sales | `/sequences` | Rep follow-up cadences (email, call, task, LinkedIn) that stop on reply; enrolled people |
| Core | `/customers/individuals` | B2C side of Customers: a person is the account, with orders, channel and consent |
| Core | `/reports` | Dashboards built from blocks (number, bars, line, donut, funnel, table) and a report library |
| Marketing | `/segments` | Segment list and rule builder with live match count and preview |
| Marketing | `/forms` | Embedded, landing and popup forms: fields mapped to CRM fields, UTM capture, what a submission becomes |
| Marketing | `/emails` | Email campaigns to a segment: A/B subject, schedule, opens, clicks, replies |
| Marketing | `/campaigns` | Campaigns with budget and spend, leads and won revenue by first-touch, last-touch or linear attribution |
| Marketing | `/journeys` | Automation: trigger, wait, branch, email, task, field update, with a goal that exits early |
| Platform | `/settings` | Workspace (who you sell to), users and roles, teams, pipeline stages and rules, custom fields, integrations, import, plan |

Press `⌘K` anywhere to search contacts, companies and deals.

## How it is put together

- `src/data/mock.ts`, `src/data/mock2.ts` — sample data. `mock2` holds orders, catalog, marketing, sequences, reports, settings and B2C.

- `src/theme.ts` — Mantine theme: spruce green primary, Instrument Sans, component defaults.
- `src/index.css` — Tailwind 4 theme tokens and CSS layer order (`theme, base, mantine, components, utilities`) so Tailwind utilities win over Mantine styles.
- `src/layout/Shell.tsx` — app shell: sidebar navigation, header search (Spotlight), user menu.
- `src/components/ui.tsx` — small shared pieces: page header, avatars, badges, stat card, date helpers.
- `src/pages/*` — one file per screen.

One record model: a company is a prospect, a customer, a partner, or more than one of these at once. Leads, Customers and Partners are views over the same companies and contacts, not separate tables.

Mantine components are used for everything interactive (tables, inputs, drawers, menus, tabs, charts); Tailwind handles layout and spacing.

## Next step

Every open deal, contact and company carries one line: what happens next, when, and who owns it (`src/components/NextStep.tsx`). It reads the earliest open task or upcoming meeting linked to the record. When there is none, the line turns amber with a Plan button. Moving a deal to a new stage, completing a task from a deal, or pressing Plan opens the "What's next?" prompt with stage-specific suggestions; the answer becomes a task linked to the deal.

## Pipeline

One pipeline for every chance to get an order, whether it comes from a converted lead, an existing customer or a partner referral. Stages are product-sales stages: Inquiry → Quote sent → Negotiating → Order confirmed (or Lost with a reason). The card tag says what kind of opportunity it is (New account, Customer, via Partner); the stages never change. Leads are the inbox before the pipeline; converting a lead creates an Inquiry. Customers' requests and reorders are opened as Inquiries directly.

## Products, services and projects

One pipeline sells all three. The difference lives in the catalog and on the order:

- **Product** lines are goods: stock, delivery date, reorder rhythm on the customer.
- **Service** lines are work: priced per hour, day, site or month; the order carries milestones (tasks for the engineer) and hours logged against what was sold. Recurring services carry a billing schedule and open a renewal inquiry before the term ends.
- **Project** orders are scoped engagements: phases with dates, milestone billing on sign-off, budget hours vs logged, change orders (small quotes on the order). `/projects` is the view across all of them.

Settings → Pipeline offers optional stages (Scoping, Presented, PO pending) for teams that need them; the default pipeline stays Inquiry → Quote sent → Negotiating → Order confirmed.

## Orders and payments

Order confirmed is the last pipeline stage. From there the order record takes over: Confirmed → Delivered (or Completed for work) → Invoiced → Paid. Delivery, invoices, payments and overdue reminders are system events on the order (synced from accounting when connected), not activities anyone logs. The customer record reads outstanding and overdue from these invoices.

## B2B and B2C

Settings → Workspace → "Who you sell to" switches between Businesses, Individuals or Both. With Both, Customers has two tabs: companies (with contacts, pipeline, quotes) and individuals (a person is the account; an order is the sale, no pipeline by default).
