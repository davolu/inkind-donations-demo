import { cn } from "@/lib/utils";
import { STATUS_LABEL, PO_STATUS_LABEL, PRIORITY_LABEL } from "@/lib/impact";
import type { DonationStatus, NeedPriority, PoStatus } from "@/lib/types";

const DONATION_STYLES: Record<DonationStatus, string> = {
  PLEDGED: "bg-blue-50 text-blue-700 ring-blue-600/20",
  PROCURING: "bg-amber-50 text-amber-700 ring-amber-600/20",
  FULFILLED: "bg-cyan-50 text-cyan-700 ring-cyan-600/20",
  RECEIVED: "bg-violet-50 text-violet-700 ring-violet-600/20",
  ACKNOWLEDGED: "bg-emerald-50 text-emerald-700 ring-emerald-600/20",
  CANCELLED: "bg-slate-100 text-slate-600 ring-slate-500/20",
};

export function StatusBadge({
  status,
  className,
}: {
  status: DonationStatus;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset",
        DONATION_STYLES[status],
        className
      )}
    >
      {STATUS_LABEL[status]}
    </span>
  );
}

const PO_STYLES: Record<PoStatus, string> = {
  DRAFT: "bg-slate-100 text-slate-600 ring-slate-500/20",
  SENT: "bg-amber-50 text-amber-700 ring-amber-600/20",
  CONFIRMED: "bg-blue-50 text-blue-700 ring-blue-600/20",
  SHIPPED: "bg-emerald-50 text-emerald-700 ring-emerald-600/20",
  CANCELLED: "bg-slate-100 text-slate-600 ring-slate-500/20",
};

export function PoBadge({ status, className }: { status: PoStatus; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset",
        PO_STYLES[status],
        className
      )}
    >
      {PO_STATUS_LABEL[status]}
    </span>
  );
}

const PRIORITY_STYLES: Record<NeedPriority, string> = {
  LOW: "bg-slate-100 text-slate-600 ring-slate-500/20",
  MEDIUM: "bg-blue-50 text-blue-700 ring-blue-600/20",
  HIGH: "bg-amber-50 text-amber-700 ring-amber-600/20",
  URGENT: "bg-rose-50 text-rose-700 ring-rose-600/20",
};

export function PriorityBadge({ priority, className }: { priority: NeedPriority; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset",
        PRIORITY_STYLES[priority],
        className
      )}
    >
      {PRIORITY_LABEL[priority]}
    </span>
  );
}
