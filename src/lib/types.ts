// ============================================================
// Domain types — shared between the Prisma branch and the in-memory
// JSON fallback. Money/impact are plain numbers here (Prisma Decimals
// are normalised to numbers in the store layer) so the UI is simple.
// ============================================================

export type Role = "DONOR" | "NONPROFIT" | "ADMIN";

export type DonationStatus =
  | "PLEDGED"
  | "PROCURING"
  | "FULFILLED"
  | "RECEIVED"
  | "ACKNOWLEDGED"
  | "CANCELLED";

export type ItemType = "GOODS" | "SERVICE";

export type ItemCategory =
  | "FOOD"
  | "CLOTHING"
  | "HYGIENE"
  | "SCHOOL_SUPPLIES"
  | "HOUSEHOLD"
  | "MEDICAL"
  | "TECHNOLOGY"
  | "PROFESSIONAL_SERVICE";

export type PoStatus = "DRAFT" | "SENT" | "CONFIRMED" | "SHIPPED" | "CANCELLED";

export type NeedPriority = "LOW" | "MEDIUM" | "HIGH" | "URGENT";

export interface User {
  id: string;
  email: string;
  name: string;
  password: string; // demo plaintext (fallback only); DB uses passwordHash
  role: Role;
  company: string | null;
  phone: string | null;
}

export interface Nonprofit {
  id: string;
  name: string;
  mission: string;
  category: ItemCategory;
  city: string;
  state: string;
  accent: string;
  managerId: string | null;
}

export interface CatalogItem {
  id: string;
  sku: string;
  name: string;
  type: ItemType;
  category: ItemCategory;
  unit: string;
  unitValue: number;
  impactMetric: string;
  impactPerUnit: number;
  description: string;
  active: boolean;
}

export interface Need {
  id: string;
  nonprofitId: string;
  catalogItemId: string;
  targetQty: number;
  fulfilledQty: number;
  priority: NeedPriority;
  note: string | null;
  createdAt: string;
}

export interface Donation {
  id: string;
  number: string;
  status: DonationStatus;
  donorId: string;
  nonprofitId: string;
  donorNote: string | null;
  totalValue: number;
  itemCount: number;
  pledgedAt: string;
  fulfilledAt: string | null;
  receivedAt: string | null;
  acknowledgedAt: string | null;
  createdAt: string;
}

export interface DonationLine {
  id: string;
  donationId: string;
  catalogItemId: string;
  quantity: number;
  unitValue: number;
  lineValue: number;
  impactMetric: string;
  impactValue: number;
}

export interface Supplier {
  id: string;
  name: string;
  category: ItemCategory;
  contactEmail: string;
  leadTimeDays: number;
  active: boolean;
}

export interface PurchaseOrder {
  id: string;
  number: string;
  status: PoStatus;
  donationId: string;
  supplierId: string;
  totalCost: number;
  supplierRef: string | null;
  createdAt: string;
  sentAt: string | null;
  shippedAt: string | null;
}

export interface Acknowledgment {
  id: string;
  donationId: string;
  message: string;
  signedBy: string;
  createdAt: string;
}

// ---- Assembled view types (joined for the UI) ----
export interface DonationLineView extends DonationLine {
  catalogItem: CatalogItem;
}

export interface DonationView extends Donation {
  donor: { id: string; name: string; email: string; company: string | null };
  nonprofit: Nonprofit;
  lines: DonationLineView[];
  purchaseOrder: (PurchaseOrder & { supplier: Supplier }) | null;
  acknowledgment: Acknowledgment | null;
}

export interface NeedView extends Need {
  catalogItem: CatalogItem;
  nonprofit: Nonprofit;
}
