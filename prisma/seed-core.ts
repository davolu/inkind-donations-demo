// Shared seeding logic — imported by both seed.ts (force) and
// seed-if-empty.ts (build-time guarded). No side effects on import.
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import {
  users,
  nonprofits,
  catalog,
  needs,
  suppliers,
  donations,
  donationLines,
  purchaseOrders,
  acknowledgments,
} from "../src/data/seed-data";

export const SEED_COUNTS = {
  users: users.length,
  nonprofits: nonprofits.length,
  catalog: catalog.length,
  needs: needs.length,
  donations: donations.length,
  purchaseOrders: purchaseOrders.length,
};

// Allow env overrides for the demo credentials.
function emailFor(id: string, fallback: string): string {
  if (id === "u-donor") return process.env.DONOR_EMAIL || fallback;
  if (id === "u-np") return process.env.NONPROFIT_EMAIL || fallback;
  if (id === "u-admin") return process.env.ADMIN_EMAIL || fallback;
  return fallback;
}
function passwordFor(id: string, fallback: string): string {
  if (id === "u-donor") return process.env.DONOR_PASSWORD || fallback;
  if (id === "u-np") return process.env.NONPROFIT_PASSWORD || fallback;
  if (id === "u-admin") return process.env.ADMIN_PASSWORD || fallback;
  return fallback;
}

export async function seedAll(db: PrismaClient) {
  for (const u of users) {
    const email = emailFor(u.id, u.email);
    const passwordHash = bcrypt.hashSync(passwordFor(u.id, u.password), 10);
    const data = {
      email,
      name: u.name,
      role: u.role,
      company: u.company ?? null,
      phone: u.phone ?? null,
      passwordHash,
    };
    await db.user.upsert({ where: { id: u.id }, update: data, create: { id: u.id, ...data } });
  }

  // Nonprofits reference managerId -> users (already created above).
  for (const n of nonprofits) {
    const data = {
      name: n.name, mission: n.mission, category: n.category,
      city: n.city, state: n.state, accent: n.accent, managerId: n.managerId ?? null,
    };
    await db.nonprofit.upsert({ where: { id: n.id }, update: data, create: { id: n.id, ...data } });
  }

  for (const c of catalog) {
    await db.catalogItem.upsert({ where: { id: c.id }, update: c, create: c });
  }

  for (const s of suppliers) {
    await db.supplier.upsert({ where: { id: s.id }, update: s, create: s });
  }

  for (const n of needs) {
    const data = {
      nonprofitId: n.nonprofitId, catalogItemId: n.catalogItemId,
      targetQty: n.targetQty, fulfilledQty: n.fulfilledQty, priority: n.priority,
      note: n.note ?? null, createdAt: new Date(n.createdAt),
    };
    await db.need.upsert({ where: { id: n.id }, update: data, create: { id: n.id, ...data } });
  }

  for (const d of donations) {
    const data = {
      number: d.number, status: d.status, donorId: d.donorId, nonprofitId: d.nonprofitId,
      donorNote: d.donorNote ?? null, totalValue: d.totalValue, itemCount: d.itemCount,
      pledgedAt: new Date(d.pledgedAt),
      fulfilledAt: d.fulfilledAt ? new Date(d.fulfilledAt) : null,
      receivedAt: d.receivedAt ? new Date(d.receivedAt) : null,
      acknowledgedAt: d.acknowledgedAt ? new Date(d.acknowledgedAt) : null,
      createdAt: new Date(d.createdAt),
    };
    await db.donation.upsert({ where: { id: d.id }, update: data, create: { id: d.id, ...data } });
  }

  for (const l of donationLines) {
    const data = {
      donationId: l.donationId, catalogItemId: l.catalogItemId, quantity: l.quantity,
      unitValue: l.unitValue, lineValue: l.lineValue,
      impactMetric: l.impactMetric, impactValue: l.impactValue,
    };
    await db.donationLine.upsert({ where: { id: l.id }, update: data, create: { id: l.id, ...data } });
  }

  for (const p of purchaseOrders) {
    const data = {
      number: p.number, status: p.status, donationId: p.donationId, supplierId: p.supplierId,
      totalCost: p.totalCost, supplierRef: p.supplierRef ?? null,
      createdAt: new Date(p.createdAt),
      sentAt: p.sentAt ? new Date(p.sentAt) : null,
      shippedAt: p.shippedAt ? new Date(p.shippedAt) : null,
    };
    await db.purchaseOrder.upsert({ where: { id: p.id }, update: data, create: { id: p.id, ...data } });
  }

  for (const a of acknowledgments) {
    const data = {
      donationId: a.donationId, message: a.message, signedBy: a.signedBy,
      createdAt: new Date(a.createdAt),
    };
    await db.acknowledgment.upsert({ where: { id: a.id }, update: data, create: { id: a.id, ...data } });
  }
}
