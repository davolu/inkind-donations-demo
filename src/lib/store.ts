import "server-only";
import { prisma, hasDatabase } from "./prisma";
import * as seed from "@/data/seed-data";
import { CATEGORY_SUPPLIER, placeSupplierOrder } from "./supplier";
import type {
  Acknowledgment,
  CatalogItem,
  Donation,
  DonationLine,
  DonationView,
  Need,
  NeedPriority,
  NeedView,
  Nonprofit,
  PurchaseOrder,
  Supplier,
  User,
} from "./types";

// ============================================================
// In-memory fallback state (used when DATABASE_URL is unset).
// Cloned from the seed so demo mutations don't corrupt the source.
// Cached on globalThis so it survives module re-evaluation (dev HMR /
// warm serverless instances). Durable persistence requires Neon.
// ============================================================
function clone<T>(v: T): T {
  return JSON.parse(JSON.stringify(v));
}

function createMem() {
  return {
    users: clone(seed.users),
    nonprofits: clone(seed.nonprofits),
    catalog: clone(seed.catalog),
    needs: clone(seed.needs),
    suppliers: clone(seed.suppliers),
    donations: clone(seed.donations),
    lines: clone(seed.donationLines),
    purchaseOrders: clone(seed.purchaseOrders),
    acknowledgments: clone(seed.acknowledgments),
  };
}

const globalForMem = globalThis as unknown as {
  __kindwellMem?: ReturnType<typeof createMem>;
};
const mem = globalForMem.__kindwellMem ?? (globalForMem.__kindwellMem = createMem());

// ---- normalisers (Prisma Decimal -> number, Date -> ISO) ----
function toNum(v: unknown): number {
  if (v === null || v === undefined) return 0;
  return typeof v === "number" ? v : Number(v);
}
function iso(d: Date | string | null | undefined): string | null {
  if (!d) return null;
  return typeof d === "string" ? d : d.toISOString();
}

function nextNumber(prefix: string, existing: string[], base: number): string {
  const max = existing.reduce((m, n) => {
    const match = n.match(/(\d+)$/);
    const v = match ? parseInt(match[1], 10) : 0;
    return Math.max(m, v);
  }, base);
  return `${prefix}-${max + 1}`;
}

// ============================================================
// Auth
// ============================================================
export async function getUserForAuth(
  email: string
): Promise<(User & { passwordHash?: string }) | null> {
  if (hasDatabase) {
    const u = await prisma.user.findUnique({ where: { email } });
    if (!u) return null;
    return {
      id: u.id, email: u.email, name: u.name, role: u.role,
      company: u.company, phone: u.phone, password: "", passwordHash: u.passwordHash,
    };
  }
  return mem.users.find((u) => u.email.toLowerCase() === email.toLowerCase()) ?? null;
}

// ============================================================
// Catalog / suppliers / nonprofits (reference data)
// ============================================================
export async function getCatalog(): Promise<CatalogItem[]> {
  if (hasDatabase) {
    const rows = await prisma.catalogItem.findMany({ orderBy: { name: "asc" } });
    return rows.map((c) => ({ ...c, unitValue: toNum(c.unitValue), impactPerUnit: toNum(c.impactPerUnit) }));
  }
  return clone(mem.catalog).sort((a, b) => a.name.localeCompare(b.name));
}

export async function getSuppliers(): Promise<Supplier[]> {
  if (hasDatabase) return prisma.supplier.findMany({ orderBy: { name: "asc" } });
  return clone(mem.suppliers);
}

export async function getNonprofits(): Promise<Nonprofit[]> {
  if (hasDatabase) return prisma.nonprofit.findMany({ orderBy: { name: "asc" } });
  return clone(mem.nonprofits).sort((a, b) => a.name.localeCompare(b.name));
}

export async function getNonprofit(id: string): Promise<Nonprofit | null> {
  if (hasDatabase) return prisma.nonprofit.findUnique({ where: { id } });
  return mem.nonprofits.find((n) => n.id === id) ?? null;
}

export async function getNonprofitByManager(userId: string): Promise<Nonprofit | null> {
  if (hasDatabase) return prisma.nonprofit.findFirst({ where: { managerId: userId } });
  return mem.nonprofits.find((n) => n.managerId === userId) ?? null;
}

// ============================================================
// Needs / wishlist
// ============================================================
function assembleNeed(n: Need): NeedView {
  return {
    ...n,
    catalogItem: mem.catalog.find((c) => c.id === n.catalogItemId)!,
    nonprofit: mem.nonprofits.find((np) => np.id === n.nonprofitId)!,
  };
}

export async function getAllNeeds(): Promise<NeedView[]> {
  if (hasDatabase) {
    const rows = await prisma.need.findMany({
      include: { catalogItem: true, nonprofit: true },
      orderBy: [{ priority: "desc" }, { createdAt: "asc" }],
    });
    return rows.map((n) => ({
      ...n,
      note: n.note,
      createdAt: iso(n.createdAt)!,
      catalogItem: { ...n.catalogItem, unitValue: toNum(n.catalogItem.unitValue), impactPerUnit: toNum(n.catalogItem.impactPerUnit) },
      nonprofit: n.nonprofit,
    }));
  }
  return clone(mem.needs).map(assembleNeed);
}

export async function getNeedsForNonprofit(nonprofitId: string): Promise<NeedView[]> {
  const all = await getAllNeeds();
  return all.filter((n) => n.nonprofitId === nonprofitId);
}

export async function addNeed(input: {
  nonprofitId: string;
  catalogItemId: string;
  targetQty: number;
  priority: NeedPriority;
  note?: string;
}): Promise<void> {
  if (hasDatabase) {
    await prisma.need.create({
      data: {
        nonprofitId: input.nonprofitId,
        catalogItemId: input.catalogItemId,
        targetQty: input.targetQty,
        priority: input.priority,
        note: input.note || null,
      },
    });
    return;
  }
  mem.needs.push({
    id: `nd-${Date.now()}`,
    nonprofitId: input.nonprofitId,
    catalogItemId: input.catalogItemId,
    targetQty: input.targetQty,
    fulfilledQty: 0,
    priority: input.priority,
    note: input.note || null,
    createdAt: new Date().toISOString(),
  });
}

export async function updateNeed(
  id: string,
  data: { targetQty?: number; priority?: NeedPriority; note?: string | null }
): Promise<void> {
  if (hasDatabase) {
    await prisma.need.update({ where: { id }, data });
    return;
  }
  const n = mem.needs.find((x) => x.id === id);
  if (!n) return;
  if (data.targetQty !== undefined) n.targetQty = data.targetQty;
  if (data.priority !== undefined) n.priority = data.priority;
  if (data.note !== undefined) n.note = data.note;
}

export async function deleteNeed(id: string): Promise<void> {
  if (hasDatabase) {
    await prisma.need.delete({ where: { id } });
    return;
  }
  const i = mem.needs.findIndex((x) => x.id === id);
  if (i >= 0) mem.needs.splice(i, 1);
}

// ============================================================
// Donation view assembly
// ============================================================
function assembleDonation(d: Donation): DonationView {
  const donor = mem.users.find((u) => u.id === d.donorId)!;
  const nonprofit = mem.nonprofits.find((n) => n.id === d.nonprofitId)!;
  const lines = mem.lines
    .filter((l) => l.donationId === d.id)
    .map((l) => ({ ...l, catalogItem: mem.catalog.find((c) => c.id === l.catalogItemId)! }));
  const po = mem.purchaseOrders.find((p) => p.donationId === d.id) ?? null;
  const ack = mem.acknowledgments.find((a) => a.donationId === d.id) ?? null;
  return {
    ...d,
    donor: { id: donor.id, name: donor.name, email: donor.email, company: donor.company },
    nonprofit,
    lines,
    purchaseOrder: po ? { ...po, supplier: mem.suppliers.find((s) => s.id === po.supplierId)! } : null,
    acknowledgment: ack,
  };
}

const dbInclude = {
  donor: true,
  nonprofit: true,
  lines: { include: { catalogItem: true } },
  purchaseOrder: { include: { supplier: true } },
  acknowledgment: true,
} as const;

function mapDbDonation(d: any): DonationView {
  return {
    id: d.id, number: d.number, status: d.status,
    donorId: d.donorId, nonprofitId: d.nonprofitId, donorNote: d.donorNote,
    totalValue: toNum(d.totalValue), itemCount: d.itemCount,
    pledgedAt: iso(d.pledgedAt)!, fulfilledAt: iso(d.fulfilledAt),
    receivedAt: iso(d.receivedAt), acknowledgedAt: iso(d.acknowledgedAt),
    createdAt: iso(d.createdAt)!,
    donor: { id: d.donor.id, name: d.donor.name, email: d.donor.email, company: d.donor.company },
    nonprofit: d.nonprofit,
    lines: d.lines.map((l: any) => ({
      id: l.id, donationId: l.donationId, catalogItemId: l.catalogItemId,
      quantity: l.quantity, unitValue: toNum(l.unitValue), lineValue: toNum(l.lineValue),
      impactMetric: l.impactMetric, impactValue: toNum(l.impactValue),
      catalogItem: { ...l.catalogItem, unitValue: toNum(l.catalogItem.unitValue), impactPerUnit: toNum(l.catalogItem.impactPerUnit) },
    })),
    purchaseOrder: d.purchaseOrder
      ? {
          ...d.purchaseOrder,
          totalCost: toNum(d.purchaseOrder.totalCost),
          createdAt: iso(d.purchaseOrder.createdAt)!,
          sentAt: iso(d.purchaseOrder.sentAt),
          shippedAt: iso(d.purchaseOrder.shippedAt),
          supplier: d.purchaseOrder.supplier,
        }
      : null,
    acknowledgment: d.acknowledgment
      ? { ...d.acknowledgment, createdAt: iso(d.acknowledgment.createdAt)! }
      : null,
  };
}

export async function getDonationsForDonor(donorId: string): Promise<DonationView[]> {
  if (hasDatabase) {
    const rows = await prisma.donation.findMany({ where: { donorId }, include: dbInclude, orderBy: { createdAt: "desc" } });
    return rows.map(mapDbDonation);
  }
  return mem.donations.filter((d) => d.donorId === donorId).sort((a, b) => b.createdAt.localeCompare(a.createdAt)).map(assembleDonation);
}

export async function getDonationsForNonprofit(nonprofitId: string): Promise<DonationView[]> {
  if (hasDatabase) {
    const rows = await prisma.donation.findMany({ where: { nonprofitId }, include: dbInclude, orderBy: { createdAt: "desc" } });
    return rows.map(mapDbDonation);
  }
  return mem.donations.filter((d) => d.nonprofitId === nonprofitId).sort((a, b) => b.createdAt.localeCompare(a.createdAt)).map(assembleDonation);
}

export async function getAllDonations(): Promise<DonationView[]> {
  if (hasDatabase) {
    const rows = await prisma.donation.findMany({ include: dbInclude, orderBy: { createdAt: "desc" } });
    return rows.map(mapDbDonation);
  }
  return clone(mem.donations).sort((a, b) => b.createdAt.localeCompare(a.createdAt)).map(assembleDonation);
}

export async function getDonation(id: string): Promise<DonationView | null> {
  if (hasDatabase) {
    const d = await prisma.donation.findUnique({ where: { id }, include: dbInclude });
    return d ? mapDbDonation(d) : null;
  }
  const d = mem.donations.find((x) => x.id === id);
  return d ? assembleDonation(d) : null;
}

// ============================================================
// Create donation (+ AUTOMATED PROCUREMENT for goods)
// ============================================================
export interface NewDonationLine {
  catalogItemId: string;
  quantity: number;
}
export interface NewDonationInput {
  donorId: string;
  nonprofitId: string;
  donorNote?: string;
  lines: NewDonationLine[];
}

interface ComputedLine {
  catalogItemId: string;
  quantity: number;
  unitValue: number;
  lineValue: number;
  impactMetric: string;
  impactValue: number;
  type: CatalogItem["type"];
  category: CatalogItem["category"];
}

async function computeLines(input: NewDonationInput) {
  const catalog = await getCatalog();
  const byId = Object.fromEntries(catalog.map((c) => [c.id, c]));
  const computed: ComputedLine[] = [];
  for (const l of input.lines) {
    const c = byId[l.catalogItemId];
    if (!c || l.quantity <= 0) continue;
    computed.push({
      catalogItemId: c.id,
      quantity: l.quantity,
      unitValue: c.unitValue,
      lineValue: c.unitValue * l.quantity,
      impactMetric: c.impactMetric,
      impactValue: c.impactPerUnit * l.quantity,
      type: c.type,
      category: c.category,
    });
  }
  const totalValue = computed.reduce((s, l) => s + l.lineValue, 0);
  const itemCount = computed.reduce((s, l) => s + l.quantity, 0);
  const goods = computed.filter((l) => l.type === "GOODS");
  const goodsValue = goods.reduce((s, l) => s + l.lineValue, 0);
  return { computed, totalValue, itemCount, goods, goodsValue };
}

export async function createDonation(input: NewDonationInput): Promise<string> {
  const { computed, totalValue, itemCount, goods, goodsValue } = await computeLines(input);
  if (computed.length === 0) throw new Error("Select at least one item to donate.");

  const hasGoods = goods.length > 0;
  const status = hasGoods ? "PROCURING" : "PLEDGED";

  // Pick a supplier from the dominant goods category for the auto-PO.
  const supplierId = hasGoods ? CATEGORY_SUPPLIER[goods[0].category] : null;

  if (hasDatabase) {
    const last = await prisma.donation.findFirst({ orderBy: { number: "desc" } });
    const number = nextNumber("DON", last ? [last.number] : [], 1046);
    const created = await prisma.donation.create({
      data: {
        number,
        status,
        donorId: input.donorId,
        nonprofitId: input.nonprofitId,
        donorNote: input.donorNote || null,
        totalValue,
        itemCount,
        lines: {
          create: computed.map((l) => ({
            catalogItemId: l.catalogItemId,
            quantity: l.quantity,
            unitValue: l.unitValue,
            lineValue: l.lineValue,
            impactMetric: l.impactMetric,
            impactValue: l.impactValue,
          })),
        },
      },
    });

    if (hasGoods && supplierId) {
      const supplier = await prisma.supplier.findUnique({ where: { id: supplierId } });
      if (supplier) {
        const lastPo = await prisma.purchaseOrder.findFirst({ orderBy: { number: "desc" } });
        const poNumber = nextNumber("PO", lastPo ? [lastPo.number] : [], 5045);
        const result = await placeSupplierOrder({
          supplier: { ...supplier, leadTimeDays: supplier.leadTimeDays },
          goodsValue,
          donationNumber: number,
        });
        await prisma.purchaseOrder.create({
          data: {
            number: poNumber,
            status: "SENT",
            donationId: created.id,
            supplierId,
            totalCost: result.totalCost,
            supplierRef: result.supplierRef,
            sentAt: new Date(result.acceptedAt),
          },
        });
      }
    }
    return created.id;
  }

  // ---- in-memory branch ----
  const id = `don-${Date.now()}`;
  const number = nextNumber("DON", mem.donations.map((d) => d.number), 1046);
  const now = new Date().toISOString();
  mem.donations.unshift({
    id, number, status, donorId: input.donorId, nonprofitId: input.nonprofitId,
    donorNote: input.donorNote || null, totalValue, itemCount,
    pledgedAt: now, fulfilledAt: null, receivedAt: null, acknowledgedAt: null, createdAt: now,
  });
  computed.forEach((l, i) => {
    mem.lines.push({
      id: `${id}-l${i + 1}`, donationId: id, catalogItemId: l.catalogItemId,
      quantity: l.quantity, unitValue: l.unitValue, lineValue: l.lineValue,
      impactMetric: l.impactMetric, impactValue: l.impactValue,
    });
  });
  if (hasGoods && supplierId) {
    const supplier = mem.suppliers.find((s) => s.id === supplierId)!;
    const result = await placeSupplierOrder({ supplier, goodsValue, donationNumber: number });
    const poNumber = nextNumber("PO", mem.purchaseOrders.map((p) => p.number), 5045);
    mem.purchaseOrders.push({
      id: `po-${Date.now()}`, number: poNumber, status: "SENT",
      donationId: id, supplierId, totalCost: result.totalCost, supplierRef: result.supplierRef,
      createdAt: now, sentAt: result.acceptedAt, shippedAt: null,
    });
  }
  return id;
}

// ============================================================
// Lifecycle transitions
// ============================================================

/** Admin: advance a donation to FULFILLED (ships the auto-PO if present). */
export async function markFulfilled(id: string): Promise<void> {
  if (hasDatabase) {
    const d = await prisma.donation.findUnique({ where: { id }, include: { purchaseOrder: true } });
    if (!d || (d.status !== "PROCURING" && d.status !== "PLEDGED")) return;
    const now = new Date();
    const ops: any[] = [
      prisma.donation.update({ where: { id }, data: { status: "FULFILLED", fulfilledAt: now } }),
    ];
    if (d.purchaseOrder) {
      ops.push(prisma.purchaseOrder.update({ where: { id: d.purchaseOrder.id }, data: { status: "SHIPPED", shippedAt: now } }));
    }
    await prisma.$transaction(ops);
    return;
  }
  const d = mem.donations.find((x) => x.id === id);
  if (!d || (d.status !== "PROCURING" && d.status !== "PLEDGED")) return;
  const now = new Date().toISOString();
  d.status = "FULFILLED";
  d.fulfilledAt = now;
  const po = mem.purchaseOrders.find((p) => p.donationId === id);
  if (po) { po.status = "SHIPPED"; po.shippedAt = now; }
}

/** Nonprofit: confirm receipt (FULFILLED -> RECEIVED) and credit the matching needs. */
export async function confirmReceipt(id: string): Promise<void> {
  if (hasDatabase) {
    const d = await prisma.donation.findUnique({ where: { id }, include: { lines: true } });
    if (!d || d.status !== "FULFILLED") return;
    const ops: any[] = [
      prisma.donation.update({ where: { id }, data: { status: "RECEIVED", receivedAt: new Date() } }),
    ];
    for (const l of d.lines) {
      const need = await prisma.need.findFirst({ where: { nonprofitId: d.nonprofitId, catalogItemId: l.catalogItemId } });
      if (need) {
        ops.push(prisma.need.update({
          where: { id: need.id },
          data: { fulfilledQty: Math.min(need.targetQty, need.fulfilledQty + l.quantity) },
        }));
      }
    }
    await prisma.$transaction(ops);
    return;
  }
  const d = mem.donations.find((x) => x.id === id);
  if (!d || d.status !== "FULFILLED") return;
  d.status = "RECEIVED";
  d.receivedAt = new Date().toISOString();
  const lines = mem.lines.filter((l) => l.donationId === id);
  for (const l of lines) {
    const need = mem.needs.find((n) => n.nonprofitId === d.nonprofitId && n.catalogItemId === l.catalogItemId);
    if (need) need.fulfilledQty = Math.min(need.targetQty, need.fulfilledQty + l.quantity);
  }
}

/** Nonprofit: send a thank-you (RECEIVED -> ACKNOWLEDGED). */
export async function acknowledgeDonation(
  id: string,
  message: string,
  signedBy: string
): Promise<void> {
  if (hasDatabase) {
    const d = await prisma.donation.findUnique({ where: { id }, include: { acknowledgment: true } });
    if (!d || d.status !== "RECEIVED" || d.acknowledgment) return;
    await prisma.$transaction([
      prisma.acknowledgment.create({ data: { donationId: id, message, signedBy } }),
      prisma.donation.update({ where: { id }, data: { status: "ACKNOWLEDGED", acknowledgedAt: new Date() } }),
    ]);
    return;
  }
  const d = mem.donations.find((x) => x.id === id);
  if (!d || d.status !== "RECEIVED") return;
  if (mem.acknowledgments.some((a) => a.donationId === id)) return;
  const now = new Date().toISOString();
  mem.acknowledgments.push({ id: `ack-${Date.now()}`, donationId: id, message, signedBy, createdAt: now });
  d.status = "ACKNOWLEDGED";
  d.acknowledgedAt = now;
}

// ============================================================
// Admin reporting
// ============================================================
export async function getPurchaseOrders(): Promise<
  (PurchaseOrder & { supplier: Supplier; donation: { number: string; nonprofitName: string } })[]
> {
  if (hasDatabase) {
    const rows = await prisma.purchaseOrder.findMany({
      include: { supplier: true, donation: { include: { nonprofit: true } } },
      orderBy: { createdAt: "desc" },
    });
    return rows.map((p) => ({
      id: p.id, number: p.number, status: p.status, donationId: p.donationId,
      supplierId: p.supplierId, totalCost: toNum(p.totalCost), supplierRef: p.supplierRef,
      createdAt: iso(p.createdAt)!, sentAt: iso(p.sentAt), shippedAt: iso(p.shippedAt),
      supplier: p.supplier,
      donation: { number: p.donation.number, nonprofitName: p.donation.nonprofit.name },
    }));
  }
  return clone(mem.purchaseOrders)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .map((p) => {
      const don = mem.donations.find((d) => d.id === p.donationId)!;
      const np = mem.nonprofits.find((n) => n.id === don.nonprofitId)!;
      return {
        ...p,
        supplier: mem.suppliers.find((s) => s.id === p.supplierId)!,
        donation: { number: don.number, nonprofitName: np.name },
      };
    });
}

export async function getDonorsWithStats(): Promise<
  { id: string; name: string; email: string; company: string | null; donationCount: number; totalValue: number }[]
> {
  const donations = await getAllDonations();
  const usersList = hasDatabase
    ? (await prisma.user.findMany({ where: { role: "DONOR" } })).map((u) => ({
        id: u.id, name: u.name, email: u.email, company: u.company,
      }))
    : mem.users.filter((u) => u.role === "DONOR").map((u) => ({ id: u.id, name: u.name, email: u.email, company: u.company }));
  return usersList.map((u) => {
    const mine = donations.filter((d) => d.donorId === u.id && d.status !== "CANCELLED");
    return {
      ...u,
      donationCount: mine.length,
      totalValue: mine.reduce((s, d) => s + d.totalValue, 0),
    };
  });
}

export async function getNonprofitsWithStats(): Promise<
  (Nonprofit & { needCount: number; donationCount: number; receivedValue: number })[]
> {
  const [nps, donations, needs] = await Promise.all([getNonprofits(), getAllDonations(), getAllNeeds()]);
  return nps.map((np) => {
    const mine = donations.filter((d) => d.nonprofitId === np.id && d.status !== "CANCELLED");
    return {
      ...np,
      needCount: needs.filter((n) => n.nonprofitId === np.id).length,
      donationCount: mine.length,
      receivedValue: mine.reduce((s, d) => s + d.totalValue, 0),
    };
  });
}
