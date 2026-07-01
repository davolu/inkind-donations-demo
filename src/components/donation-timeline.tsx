import { Check } from "lucide-react";
import { cn } from "@/lib/utils";
import { LIFECYCLE, STATUS_LABEL, statusIndex, formatDate } from "@/lib/impact";
import type { DonationStatus } from "@/lib/types";

const STEP_HINT: Record<string, string> = {
  PLEDGED: "Donor committed",
  PROCURING: "Auto purchase order",
  FULFILLED: "Shipped / delivered",
  RECEIVED: "Confirmed by nonprofit",
  ACKNOWLEDGED: "Thank-you sent",
};

export function DonationTimeline({
  status,
  dates,
}: {
  status: DonationStatus;
  dates: {
    pledgedAt: string;
    fulfilledAt: string | null;
    receivedAt: string | null;
    acknowledgedAt: string | null;
  };
}) {
  if (status === "CANCELLED") {
    return (
      <div className="rounded-lg border border-dashed bg-secondary/30 p-4 text-sm text-muted-foreground">
        This donation was cancelled.
      </div>
    );
  }
  const current = statusIndex(status);
  const dateFor: Record<string, string | null> = {
    PLEDGED: dates.pledgedAt,
    PROCURING: dates.pledgedAt,
    FULFILLED: dates.fulfilledAt,
    RECEIVED: dates.receivedAt,
    ACKNOWLEDGED: dates.acknowledgedAt,
  };

  return (
    <ol className="space-y-0">
      {LIFECYCLE.map((step, i) => {
        const done = i < current;
        const active = i === current;
        const isLast = i === LIFECYCLE.length - 1;
        return (
          <li key={step} className="flex gap-3">
            <div className="flex flex-col items-center">
              <span
                className={cn(
                  "flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-2 text-xs font-semibold transition-colors",
                  done && "border-primary bg-primary text-primary-foreground",
                  active && "border-primary bg-primary/10 text-primary",
                  !done && !active && "border-border bg-card text-muted-foreground"
                )}
              >
                {done ? <Check className="h-4 w-4" /> : i + 1}
              </span>
              {!isLast && (
                <span className={cn("my-0.5 w-0.5 flex-1 grow", done ? "bg-primary" : "bg-border")} style={{ minHeight: 22 }} />
              )}
            </div>
            <div className={cn("pb-5", isLast && "pb-0")}>
              <div className={cn("text-sm font-medium", active || done ? "text-foreground" : "text-muted-foreground")}>
                {STATUS_LABEL[step]}
              </div>
              <div className="text-xs text-muted-foreground">
                {STEP_HINT[step]}
                {(done || active) && dateFor[step] ? ` · ${formatDate(dateFor[step])}` : ""}
              </div>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
