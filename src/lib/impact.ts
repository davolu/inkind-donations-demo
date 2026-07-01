// ============================================================
// Pure helpers: labels, money/impact formatting, lifecycle ordering,
// and impact-metric aggregation. No DB access — safe in client code.
// ============================================================
import type {
  DonationStatus,
  ItemCategory,
  ItemType,
  NeedPriority,
  PoStatus,
  DonationView,
} from "./types";

export const STATUS_LABEL: Record<DonationStatus, string> = {
  PLEDGED: "Pledged",
  PROCURING: "Procuring",
  FULFILLED: "Fulfilled",
  RECEIVED: "Received",
  ACKNOWLEDGED: "Acknowledged",
  CANCELLED: "Cancelled",
};

// Ordered lifecycle for the timeline / progress bar.
export const LIFECYCLE: DonationStatus[] = [
  "PLEDGED",
  "PROCURING",
  "FULFILLED",
  "RECEIVED",
  "ACKNOWLEDGED",
];

export function statusIndex(s: DonationStatus): number {
  const i = LIFECYCLE.indexOf(s);
  return i < 0 ? 0 : i;
}

export const PO_STATUS_LABEL: Record<PoStatus, string> = {
  DRAFT: "Draft",
  SENT: "Sent to supplier",
  CONFIRMED: "Confirmed",
  SHIPPED: "Shipped",
  CANCELLED: "Cancelled",
};

export const PRIORITY_LABEL: Record<NeedPriority, string> = {
  LOW: "Low",
  MEDIUM: "Medium",
  HIGH: "High",
  URGENT: "Urgent",
};

export const CATEGORY_LABEL: Record<ItemCategory, string> = {
  FOOD: "Food",
  CLOTHING: "Clothing",
  HYGIENE: "Hygiene",
  SCHOOL_SUPPLIES: "School supplies",
  HOUSEHOLD: "Household",
  MEDICAL: "Medical",
  TECHNOLOGY: "Technology",
  PROFESSIONAL_SERVICE: "Professional service",
};

export const TYPE_LABEL: Record<ItemType, string> = {
  GOODS: "Goods",
  SERVICE: "Service",
};

export function formatMoney(n: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(n);
}

export function formatNumber(n: number): string {
  return new Intl.NumberFormat("en-US", {
    maximumFractionDigits: n % 1 === 0 ? 0 : 1,
  }).format(n);
}

export function formatDate(iso: string | null): string {
  if (!iso) return "—";
  return new Date(iso).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

/**
 * Aggregate impact across donations, summed per impact metric.
 * Only counts donations that have been at least RECEIVED unless
 * `includePending` is set (donor dashboard shows committed impact).
 */
export function aggregateImpact(
  donations: DonationView[],
  opts: { includePending?: boolean } = {}
): { metric: string; value: number }[] {
  const totals = new Map<string, number>();
  for (const d of donations) {
    if (d.status === "CANCELLED") continue;
    if (!opts.includePending && statusIndex(d.status) < statusIndex("RECEIVED")) {
      continue;
    }
    for (const l of d.lines) {
      totals.set(l.impactMetric, (totals.get(l.impactMetric) ?? 0) + l.impactValue);
    }
  }
  return Array.from(totals.entries())
    .map(([metric, value]) => ({ metric, value }))
    .sort((a, b) => b.value - a.value);
}
