import "server-only";
import type { ItemCategory, Supplier } from "./types";

// ============================================================
// SUPPLIER INTEGRATION HOOK (stub)
// ------------------------------------------------------------
// This is the single, clearly-bounded seam where a real supplier
// /marketplace API would drop in. Today it simulates "placing"
// an automated purchase order and returns a confirmation ref +
// wholesale cost. A production build would replace the body of
// `placeSupplierOrder` with an authenticated POST to the supplier
// (e.g. a food-bank wholesaler, Amazon Business, a medical
// distributor) and persist the returned order id as `supplierRef`.
// Nothing else in the app needs to change.
// ============================================================

/** Map a goods category to the supplier that fulfils it. */
export const CATEGORY_SUPPLIER: Record<ItemCategory, string> = {
  FOOD: "sup-food",
  HOUSEHOLD: "sup-general",
  HYGIENE: "sup-general",
  SCHOOL_SUPPLIES: "sup-general",
  CLOTHING: "sup-apparel",
  MEDICAL: "sup-medical",
  TECHNOLOGY: "sup-tech",
  PROFESSIONAL_SERVICE: "sup-general",
};

/** Wholesale cost factor applied to fair-market value when procuring. */
export const WHOLESALE_FACTOR = 0.7;

export interface SupplierOrderResult {
  supplierRef: string;
  totalCost: number;
  acceptedAt: string;
}

/**
 * Stubbed supplier call. Deterministic so the demo is reproducible.
 * Replace the body with a real API call; keep the signature.
 */
export async function placeSupplierOrder(args: {
  supplier: Supplier;
  goodsValue: number;
  donationNumber: string;
}): Promise<SupplierOrderResult> {
  const { supplier, goodsValue, donationNumber } = args;
  const prefix = supplier.name
    .split(/\s+/)
    .map((w) => w[0])
    .join("")
    .toUpperCase()
    .slice(0, 3);
  const seq = donationNumber.replace(/\D/g, "");
  return {
    supplierRef: `${prefix}-${seq}`,
    totalCost: Math.round(goodsValue * WHOLESALE_FACTOR),
    acceptedAt: new Date().toISOString(),
  };
}
