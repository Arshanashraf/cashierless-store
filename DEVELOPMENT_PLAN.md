# SmartStore development plan

## Phase 1 — Foundation
- Set up a Next.js App Router, TypeScript, Tailwind, and PostgreSQL/Prisma project.
- Define users, roles, categories, products, shopping sessions, saved-price session items, and receipts.
- Add realistic starter catalog data and a demo admin account.

## Phase 2 — Customer journey
- Build responsive landing, store, account, basket, receipt-history, and receipt views.
- Add secure registration/sign-in and role-aware navigation.
- Support product search, categories, basket quantity changes, stock checks, and a simulated purchase flow.

## Phase 3 — Store management
- Add an admin overview with sales, customer, product, and completed-session counts.
- Add product creation, updates, removal, and a recent transaction list.

## Phase 4 — Integrity and delivery
- Validate requests on the server and keep price calculations server-side.
- Complete purchases in a PostgreSQL transaction, decrement stock safely, and create one receipt per session.
- Document setup, environment configuration, demo credentials, and deployment commands.
- Run the production build and resolve type or compilation issues.

## Current implementation
The app and PostgreSQL schema, API routes, responsive customer/admin interface, and seed script are included. Run the database setup and seed commands in README before using the app; it does not use placeholder client-side storage.
