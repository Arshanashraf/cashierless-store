<<<<<<< HEAD
# SmartStore

A cashierless-shopping MVP built with Next.js App Router, TypeScript, Tailwind CSS, PostgreSQL, and Prisma. It simulates the whole visit digitally: sign in, browse, fill a basket, leave the store, and receive a saved receipt. Payments are simulated; no payment details are collected.

## Requirements

- Node.js 20.9 or newer and npm
- PostgreSQL 14 or newer

## Run locally

1. Create a PostgreSQL database named `smartstore` (or choose another name).
2. Copy `.env.example` to `.env` and set `DATABASE_URL`. Replace `AUTH_SECRET` with a random string of at least 32 characters.
3. Install and initialise the project:

   ```sh
   npm install
   npm run db:generate
   npm run db:push
   npm run db:seed
   npm run dev
   ```

4. Open [http://localhost:3000](http://localhost:3000).

Demo admin: `admin@smartstore.demo` / `SmartStore123!`. Change this password before exposing a deployed environment.

New accounts are customers. Admin routes and inventory mutations require an authenticated admin session. Product prices are read from the database, copied onto session items, and used by the completion transaction. Completion atomically checks/decrements stock, marks the active session complete, and creates its unique receipt.

## Database and seed

`prisma/schema.prisma` contains the PostgreSQL models and relationships. Active shopping visits expire after 24 hours. `npm run db:push` applies the schema for local MVP development. `npm run db:seed` creates categories, 12 starter products, and the demo admin. For a shared/production database, create migrations with Prisma Migrate and store secrets in the hosting provider’s environment settings.

## Useful commands

```sh
npm run dev
npm run build
npm run typecheck
npm run start
npm run db:generate
npm run db:push
npm run db:seed
```

See [DEVELOPMENT_PLAN.md](./DEVELOPMENT_PLAN.md) for the implementation phases.
=======
# cashierless-store
>>>>>>> c2c28c2b711673e72e114039eb7f76d3b65cd8d5
