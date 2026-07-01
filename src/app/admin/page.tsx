import Link from "next/link";
import { Gift, DollarSign, Truck, Building2, ArrowRight, Sparkles } from "lucide-react";
import {
  getAllDonations,
  getPurchaseOrders,
  getNonprofits,
} from "@/lib/store";
import { aggregateImpact, formatMoney, formatNumber, STATUS_LABEL } from "@/lib/impact";
import { StatCard } from "@/components/stat-card";
import { StatusBadge } from "@/components/status-badge";
import type { DonationStatus } from "@/lib/types";

const PIPELINE: DonationStatus[] = ["PLEDGED", "PROCURING", "FULFILLED", "RECEIVED", "ACKNOWLEDGED"];

export default async function AdminOverview() {
  const [donations, pos, nonprofits] = await Promise.all([
    getAllDonations(),
    getPurchaseOrders(),
    getNonprofits(),
  ]);

  const active = donations.filter((d) => d.status !== "CANCELLED");
  const totalValue = active.reduce((s, d) => s + d.totalValue, 0);
  const openPos = pos.filter((p) => p.status !== "SHIPPED" && p.status !== "CANCELLED").length;
  const impact = aggregateImpact(donations, { includePending: true });

  const byStatus = Object.fromEntries(
    PIPELINE.map((s) => [s, active.filter((d) => d.status === s).length])
  ) as Record<DonationStatus, number>;
  const maxCount = Math.max(1, ...Object.values(byStatus));

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">Operations overview</h1>
        <p className="mt-1 text-muted-foreground">
          The whole in-kind pipeline — donations, procurement, and impact.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard icon={Gift} label="Total donations" value={active.length} sub="Across all nonprofits" accent="primary" />
        <StatCard icon={DollarSign} label="In-kind value" value={formatMoney(totalValue)} sub="Fair-market value" accent="emerald" />
        <StatCard icon={Truck} label="Open purchase orders" value={openPos} sub={`${pos.length} total POs`} accent="amber" />
        <StatCard icon={Building2} label="Partner nonprofits" value={nonprofits.length} sub="Receiving organizations" accent="violet" />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Pipeline */}
        <div className="rounded-xl border bg-card p-6 shadow-sm lg:col-span-2">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold text-card-foreground">Donation pipeline</h2>
            <Link href="/admin/donations" className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline">
              View all <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="mt-5 space-y-3">
            {PIPELINE.map((s) => (
              <div key={s} className="flex items-center gap-3">
                <div className="w-28 shrink-0">
                  <StatusBadge status={s} />
                </div>
                <div className="h-3 flex-1 overflow-hidden rounded-full bg-secondary">
                  <div className="h-full rounded-full bg-primary/70" style={{ width: `${(byStatus[s] / maxCount) * 100}%` }} />
                </div>
                <span className="w-8 text-right text-sm font-medium text-foreground">{byStatus[s]}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Impact */}
        <div className="rounded-xl border bg-card p-6 shadow-sm">
          <h2 className="flex items-center gap-2 font-semibold text-card-foreground">
            <Sparkles className="h-4 w-4 text-accent" /> Aggregate impact
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">Across all committed donations.</p>
          <div className="mt-4 space-y-3">
            {impact.map((m) => (
              <div key={m.metric} className="flex items-baseline justify-between border-b pb-3 last:border-0 last:pb-0">
                <span className="text-sm capitalize text-muted-foreground">{m.metric}</span>
                <span className="text-lg font-bold tracking-tight text-foreground">{formatNumber(m.value)}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent donations */}
      <div className="rounded-xl border bg-card p-6 shadow-sm">
        <h2 className="font-semibold text-card-foreground">Latest donations</h2>
        <div className="mt-3 divide-y">
          {donations.slice(0, 6).map((d) => (
            <Link key={d.id} href={`/admin/donations/${d.id}`} className="flex items-center justify-between gap-3 py-3 transition-colors hover:bg-secondary/30">
              <div className="flex items-center gap-3">
                <span className="font-mono text-xs text-muted-foreground">{d.number}</span>
                <span className="text-sm font-medium text-foreground">{d.donor.name}</span>
                <span className="text-xs text-muted-foreground">→ {d.nonprofit.name}</span>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-sm font-medium">{formatMoney(d.totalValue)}</span>
                <StatusBadge status={d.status} />
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
