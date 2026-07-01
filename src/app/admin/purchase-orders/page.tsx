import { Truck, Info } from "lucide-react";
import { getPurchaseOrders } from "@/lib/store";
import { PoBadge } from "@/components/status-badge";
import { formatMoney, formatDate } from "@/lib/impact";

export default async function PurchaseOrdersPage() {
  const pos = await getPurchaseOrders();
  const totalCost = pos.reduce((s, p) => s + p.totalCost, 0);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">Purchase orders</h1>
        <p className="mt-1 text-muted-foreground">
          Auto-generated when a goods donation is pledged — the platform procures from a supplier.
        </p>
      </div>

      <div className="flex items-start gap-2 rounded-xl border border-dashed bg-secondary/30 p-4 text-sm text-muted-foreground">
        <Info className="mt-0.5 h-4 w-4 shrink-0" />
        <span>
          The supplier layer is a <span className="font-medium text-foreground">pluggable stub</span> — a real
          wholesaler / marketplace API drops into <code className="rounded bg-secondary px-1 py-0.5 text-xs">src/lib/supplier.ts</code> with
          no other changes. Service donations skip procurement.
        </span>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border bg-card p-5 shadow-sm">
          <div className="text-sm text-muted-foreground">Total POs</div>
          <div className="mt-1 text-2xl font-bold">{pos.length}</div>
        </div>
        <div className="rounded-xl border bg-card p-5 shadow-sm">
          <div className="text-sm text-muted-foreground">Shipped</div>
          <div className="mt-1 text-2xl font-bold">{pos.filter((p) => p.status === "SHIPPED").length}</div>
        </div>
        <div className="rounded-xl border bg-card p-5 shadow-sm">
          <div className="text-sm text-muted-foreground">Procurement spend</div>
          <div className="mt-1 text-2xl font-bold">{formatMoney(totalCost)}</div>
        </div>
      </div>

      <div className="overflow-x-auto rounded-xl border bg-card shadow-sm">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b bg-secondary/40 text-left text-xs uppercase tracking-wide text-muted-foreground">
              <th className="px-4 py-2.5 font-medium">PO</th>
              <th className="px-4 py-2.5 font-medium">Donation</th>
              <th className="px-4 py-2.5 font-medium">Nonprofit</th>
              <th className="px-4 py-2.5 font-medium">Supplier</th>
              <th className="px-4 py-2.5 font-medium">Supplier ref</th>
              <th className="px-4 py-2.5 text-right font-medium">Cost</th>
              <th className="px-4 py-2.5 font-medium">Status</th>
              <th className="hidden px-4 py-2.5 font-medium md:table-cell">Shipped</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {pos.map((p) => (
              <tr key={p.id} className="hover:bg-secondary/30">
                <td className="px-4 py-3 font-mono text-xs font-medium text-foreground">{p.number}</td>
                <td className="px-4 py-3 font-mono text-xs text-muted-foreground">{p.donation.number}</td>
                <td className="px-4 py-3 text-foreground">{p.donation.nonprofitName}</td>
                <td className="px-4 py-3 text-foreground">
                  <span className="inline-flex items-center gap-1.5">
                    <Truck className="h-3.5 w-3.5 text-muted-foreground" /> {p.supplier.name}
                  </span>
                </td>
                <td className="px-4 py-3 font-mono text-xs text-muted-foreground">{p.supplierRef ?? "—"}</td>
                <td className="px-4 py-3 text-right font-medium">{formatMoney(p.totalCost)}</td>
                <td className="px-4 py-3"><PoBadge status={p.status} /></td>
                <td className="hidden px-4 py-3 text-muted-foreground md:table-cell">{formatDate(p.shippedAt)}</td>
              </tr>
            ))}
            {pos.length === 0 && (
              <tr><td colSpan={8} className="px-4 py-10 text-center text-muted-foreground">No purchase orders yet.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
