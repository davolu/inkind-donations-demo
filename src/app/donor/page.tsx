import Link from "next/link";
import {
  Gift,
  DollarSign,
  Building2,
  Sparkles,
  ArrowRight,
  Heart,
} from "lucide-react";
import { getSessionUser } from "@/lib/session";
import { getDonationsForDonor } from "@/lib/store";
import { aggregateImpact, formatMoney, formatNumber } from "@/lib/impact";
import { StatCard } from "@/components/stat-card";
import { StatusBadge } from "@/components/status-badge";
import { Button } from "@/components/ui/button";

export default async function DonorDashboard() {
  const user = (await getSessionUser())!;
  const donations = await getDonationsForDonor(user.id);
  const active = donations.filter((d) => d.status !== "CANCELLED");

  const totalValue = active.reduce((s, d) => s + d.totalValue, 0);
  const totalItems = active.reduce((s, d) => s + d.itemCount, 0);
  const nonprofitsHelped = new Set(active.map((d) => d.nonprofitId)).size;
  const impact = aggregateImpact(donations, { includePending: true });
  const recent = donations.slice(0, 4);

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            Welcome back, {user.name.split(" ")[0]}
          </h1>
          <p className="mt-1 text-muted-foreground">
            Here&apos;s the impact of your in-kind giving so far.
          </p>
        </div>
        <Link href="/donor/give">
          <Button>
            <Gift className="mr-2 h-4 w-4" /> Give again
          </Button>
        </Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard icon={DollarSign} label="Total value given" value={formatMoney(totalValue)} sub="Fair-market value of goods & services" accent="primary" />
        <StatCard icon={Gift} label="Items donated" value={formatNumber(totalItems)} sub={`${active.length} donations`} accent="accent" />
        <StatCard icon={Building2} label="Nonprofits helped" value={nonprofitsHelped} sub="Organizations supported" accent="violet" />
        <StatCard icon={Sparkles} label="Impact metrics" value={impact.length} sub="Distinct outcomes created" accent="emerald" />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Impact panel */}
        <div className="rounded-xl border bg-card p-6 shadow-sm lg:col-span-1">
          <h2 className="flex items-center gap-2 font-semibold text-card-foreground">
            <Heart className="h-4 w-4 text-accent" /> Your impact
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Computed from each item&apos;s impact model.
          </p>
          <div className="mt-4 space-y-3">
            {impact.length === 0 && (
              <p className="text-sm text-muted-foreground">No impact yet — make your first donation.</p>
            )}
            {impact.map((m) => (
              <div key={m.metric} className="flex items-baseline justify-between border-b pb-3 last:border-0 last:pb-0">
                <span className="text-sm capitalize text-muted-foreground">{m.metric}</span>
                <span className="text-xl font-bold tracking-tight text-foreground">
                  {formatNumber(m.value)}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Recent donations */}
        <div className="rounded-xl border bg-card p-6 shadow-sm lg:col-span-2">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold text-card-foreground">Recent donations</h2>
            <Link href="/donor/donations" className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline">
              View all <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="mt-4 divide-y">
            {recent.length === 0 && (
              <p className="py-6 text-center text-sm text-muted-foreground">
                You haven&apos;t made any donations yet.
              </p>
            )}
            {recent.map((d) => (
              <Link
                key={d.id}
                href={`/donor/donations/${d.id}`}
                className="flex items-center justify-between gap-3 py-3 transition-colors hover:bg-secondary/40"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs text-muted-foreground">{d.number}</span>
                    <StatusBadge status={d.status} />
                  </div>
                  <div className="mt-0.5 truncate text-sm font-medium text-foreground">
                    {d.nonprofit.name}
                  </div>
                  <div className="truncate text-xs text-muted-foreground">
                    {d.lines.map((l) => `${l.quantity}× ${l.catalogItem.name}`).join(", ")}
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-semibold text-foreground">{formatMoney(d.totalValue)}</div>
                  <div className="text-xs text-muted-foreground">{d.itemCount} items</div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
