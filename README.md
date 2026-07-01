# Kindwell — In-Kind Donations Platform (POC)

A working prototype of a **non-cash (in-kind) donations platform**: donors give
**goods or services** (not cash) to nonprofits, the platform **automates
procurement** of those goods against a supplier, tracks the full donation
lifecycle, measures **impact**, and lets nonprofits **confirm receipt and
acknowledge** their donors.

**Live demo:** https://inkind-donations-demo.vercel.app

> Built to run fully on first deploy. With **no database** it serves a complete,
> seeded experience from a bundled JSON fallback; attach a Neon Postgres and the
> same data is migrated + seeded for durable, multi-user persistence.

## Demo logins

| Role | Email | Password | Space |
|------|-------|----------|-------|
| Donor | `donor@kindwell.org` | `donor2026` | `/donor` |
| Nonprofit | `partner@kindwell.org` | `partner2026` | `/nonprofit` |
| Admin | `admin@kindwell.org` | `admin2026` | `/admin` |

## Core flow

1. **Donor** browses a nonprofit's wishlist + a valued catalog (goods & services),
   builds a donation with live value + projected impact, and pledges it.
2. **Automated procurement** — a goods donation auto-generates a **purchase order**
   against a (stubbed) supplier and the donation moves to `Procuring`.
3. **Admin** advances fulfilment — the PO ships and the donation becomes `Fulfilled`.
4. **Nonprofit** confirms receipt (`Received`, credits their needs) and sends a
   **thank-you** (`Acknowledged`).
5. **Donor** sees status + the acknowledgment; the impact dashboard rolls up meals,
   families, students, etc.

Lifecycle: `Pledged → Procuring → Fulfilled → Received → Acknowledged`
(services skip the procurement step).

## Stack

- **Next.js 14** (App Router) + **TypeScript** + **Tailwind** + **shadcn/ui**
- **Prisma** + **PostgreSQL** (Neon-ready) — relational integrity for donations,
  fulfilment and impact (DECIMAL money, enum states, enforced FKs)
- **NextAuth** credentials with three roles (`DONOR` / `NONPROFIT` / `ADMIN`),
  middleware-protected routes
- Snappy UX: server actions + `useTransition` + optimistic `router.refresh()`,
  toasts, dialogs, skeletons, live client-side filtering

## Automated procurement (pluggable stub)

The supplier integration is a single, clearly-bounded seam in
[`src/lib/supplier.ts`](src/lib/supplier.ts) — `placeSupplierOrder()` simulates
placing an order and returns a confirmation ref + wholesale cost. A real
wholesaler / marketplace API drops in there with no other changes.

## Data model

`User` (role) · `Nonprofit` · `Need` (wishlist) · `CatalogItem` (goods/services
with unit value + impact metric) · `Donation` + `DonationLine` · `PurchaseOrder`
+ `Supplier` · `Acknowledgment`. See [`prisma/schema.prisma`](prisma/schema.prisma).

## Local development

```bash
npm install
npm run dev            # http://localhost:3000 (JSON fallback, no DB needed)
```

## Deploy / attach Neon

Set these env vars in Vercel:

| Var | Purpose |
|-----|---------|
| `DATABASE_URL` | Neon pooled connection string |
| `DATABASE_URL_UNPOOLED` | Neon direct URL (used for `migrate deploy` at build) |
| `NEXTAUTH_SECRET` | `openssl rand -base64 32` |
| `NEXTAUTH_URL` | the production URL |

The build runs `prisma migrate deploy` then a guarded **seed-if-empty**, so the
first deploy with a DB attached populates it and never overwrites real data after.

## What's stubbed vs built

- **Built:** the full donation lifecycle, role-based auth + portals, automated PO
  generation + advancement, needs management, receipt + acknowledgment, impact
  metrics, admin reporting, JSON-fallback + Prisma persistence.
- **Stubbed (by design for a POC):** the live supplier API and any payment rails.
  Procurement is a real automated PO workflow with a clean supplier hook.
