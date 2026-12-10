# Mostafa Motors & Transport — Fare Desk

A standalone starter app for managing covervan transport trips, customer fares, driver rates, advances, and outstanding balances. It includes a realistic all-time demo dataset and a PostgreSQL/Prisma schema for the next step toward a shared production database.

## Run locally

Requirements: Node.js 20.9+ and npm.

```bash
npm install
npm run dev
```

Open http://localhost:3000. The demo UI works without a database. New and edited-in-session trips are saved in that browser's local storage; this is a prototype, not yet shared between users or devices.

## PostgreSQL (optional setup)

1. Copy `.env.example` to `.env` and set `DATABASE_URL` to your PostgreSQL connection string.
2. Run `npm run db:generate` then `npm run db:push`.
3. Run `npm run db:seed` to load sample customer, vehicle, driver, route-rate, and trip records.

The initial dashboard uses its own browser demo data so you can preview the workflow before connecting the Prisma models to server actions/API routes. Do not enter sensitive customer data until authentication, server-side persistence, backups, and access controls are configured.

## Included

- Overview dashboard with all-time totals, monthly fare chart, recent trips, and outstanding balances
- Trip list with search and status filters; add trip and export visible rows to CSV
- Fleet, driver, route-rate, and report navigation previews
- Responsive layout and Bangladeshi Taka formatting
- Prisma schema and optional all-time sample seed data

All fares/rates and people in the demo data are fictional examples. Verify the company's tax, commission, and accounting rules before using calculations operationally.
