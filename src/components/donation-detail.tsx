import Link from "next/link";
import {
  ArrowLeft,
  Package,
  Truck,
  Sparkles,
  MessageSquareHeart,
  Building2,
  User as UserIcon,
} from "lucide-react";
import { StatusBadge, PoBadge } from "@/components/status-badge";
import { DonationTimeline } from "@/components/donation-timeline";
import { CATEGORY_LABEL, TYPE_LABEL, formatMoney, formatNumber, formatDate } from "@/lib/impact";
import type { DonationView } from "@/lib/types";

export function DonationDetail({
  donation,
  backHref,
  backLabel,
  perspective,
  actions,
}: {
  donation: DonationView;
  backHref: string;
  backLabel: string;
  perspective: "donor" | "nonprofit" | "admin";
  actions?: React.ReactNode;
}) {
  const d = donation;
  return (
    <div className="space-y-6">
      <Link href={backHref} className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="h-4 w-4" /> {backLabel}
      </Link>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl font-bold tracking-tight text-foreground">{d.number}</h1>
            <StatusBadge status={d.status} />
          </div>
          <p className="mt-1 text-muted-foreground">
            {perspective === "donor" ? "To " : "From "}
            <span className="font-medium text-foreground">
              {perspective === "donor" ? d.nonprofit.name : d.donor.name}
            </span>{" "}
            · Pledged {formatDate(d.pledgedAt)}
          </p>
        </div>
        <div className="text-right">
          <div className="text-2xl font-bold tracking-tight text-foreground">{formatMoney(d.totalValue)}</div>
          <div className="text-xs text-muted-foreground">{d.itemCount} items</div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          {/* Items */}
          <div className="rounded-xl border bg-card shadow-sm">
            <div className="flex items-center gap-2 border-b px-5 py-3">
              <Package className="h-4 w-4 text-muted-foreground" />
              <h2 className="font-semibold text-card-foreground">Donated items</h2>
            </div>
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs uppercase tracking-wide text-muted-foreground">
                  <th className="px-5 py-2 font-medium">Item</th>
                  <th className="px-5 py-2 font-medium">Qty</th>
                  <th className="hidden px-5 py-2 font-medium sm:table-cell">Impact</th>
                  <th className="px-5 py-2 text-right font-medium">Value</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {d.lines.map((l) => (
                  <tr key={l.id}>
                    <td className="px-5 py-3">
                      <div className="font-medium text-foreground">{l.catalogItem.name}</div>
                      <div className="text-xs text-muted-foreground">
                        {TYPE_LABEL[l.catalogItem.type]} · {CATEGORY_LABEL[l.catalogItem.category]}
                      </div>
                    </td>
                    <td className="px-5 py-3 text-muted-foreground">{l.quantity}</td>
                    <td className="hidden px-5 py-3 sm:table-cell">
                      <span className="inline-flex items-center gap-1 text-xs text-emerald-700">
                        <Sparkles className="h-3 w-3" />
                        {formatNumber(l.impactValue)} {l.impactMetric}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-right font-medium">{formatMoney(l.lineValue)}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="border-t bg-secondary/30">
                  <td className="px-5 py-3 font-medium" colSpan={3}>Total value</td>
                  <td className="px-5 py-3 text-right font-bold">{formatMoney(d.totalValue)}</td>
                </tr>
              </tfoot>
            </table>
          </div>

          {d.donorNote && (
            <div className="rounded-xl border bg-card p-5 shadow-sm">
              <h2 className="flex items-center gap-2 text-sm font-semibold text-card-foreground">
                <MessageSquareHeart className="h-4 w-4 text-muted-foreground" /> Note from the donor
              </h2>
              <p className="mt-2 text-sm italic text-muted-foreground">“{d.donorNote}”</p>
            </div>
          )}

          {/* Acknowledgment */}
          {d.acknowledgment && (
            <div className="rounded-xl border border-accent/30 bg-accent/5 p-5 shadow-sm">
              <h2 className="flex items-center gap-2 text-sm font-semibold text-foreground">
                <MessageSquareHeart className="h-4 w-4 text-accent" /> Thank-you from {d.nonprofit.name}
              </h2>
              <p className="mt-2 text-sm text-foreground">“{d.acknowledgment.message}”</p>
              <p className="mt-2 text-xs text-muted-foreground">
                — {d.acknowledgment.signedBy} · {formatDate(d.acknowledgment.createdAt)}
              </p>
            </div>
          )}

          {/* Purchase order (procurement) */}
          {d.purchaseOrder && (
            <div className="rounded-xl border bg-card p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <h2 className="flex items-center gap-2 text-sm font-semibold text-card-foreground">
                  <Truck className="h-4 w-4 text-muted-foreground" /> Procurement
                </h2>
                <PoBadge status={d.purchaseOrder.status} />
              </div>
              <dl className="mt-3 grid grid-cols-2 gap-3 text-sm sm:grid-cols-4">
                <Field label="PO number" value={d.purchaseOrder.number} mono />
                <Field label="Supplier" value={d.purchaseOrder.supplier.name} />
                <Field label="Supplier ref" value={d.purchaseOrder.supplierRef ?? "—"} mono />
                <Field label="Cost" value={formatMoney(d.purchaseOrder.totalCost)} />
              </dl>
              <p className="mt-3 text-xs text-muted-foreground">
                Auto-generated when the donation was pledged. A real supplier API would drop into this hook.
              </p>
            </div>
          )}
        </div>

        {/* Sidebar: timeline + parties + actions */}
        <div className="space-y-6 lg:col-span-1">
          {actions && (
            <div className="rounded-xl border bg-card p-5 shadow-sm">{actions}</div>
          )}

          <div className="rounded-xl border bg-card p-5 shadow-sm">
            <h2 className="mb-4 text-sm font-semibold text-card-foreground">Lifecycle</h2>
            <DonationTimeline
              status={d.status}
              dates={{
                pledgedAt: d.pledgedAt,
                fulfilledAt: d.fulfilledAt,
                receivedAt: d.receivedAt,
                acknowledgedAt: d.acknowledgedAt,
              }}
            />
          </div>

          <div className="rounded-xl border bg-card p-5 shadow-sm">
            <h2 className="mb-3 text-sm font-semibold text-card-foreground">Parties</h2>
            <div className="space-y-3 text-sm">
              <div className="flex items-start gap-2.5">
                <UserIcon className="mt-0.5 h-4 w-4 text-muted-foreground" />
                <div>
                  <div className="font-medium text-foreground">{d.donor.name}</div>
                  <div className="text-xs text-muted-foreground">
                    Donor{d.donor.company ? ` · ${d.donor.company}` : ""}
                  </div>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <Building2 className="mt-0.5 h-4 w-4 text-muted-foreground" />
                <div>
                  <div className="font-medium text-foreground">{d.nonprofit.name}</div>
                  <div className="text-xs text-muted-foreground">
                    {d.nonprofit.city}, {d.nonprofit.state}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function Field({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
  return (
    <div>
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className={mono ? "font-mono text-foreground" : "text-foreground"}>{value}</dd>
    </div>
  );
}
