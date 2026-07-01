import Link from "next/link";
import { Inbox, PackageCheck, DollarSign, ListChecks, ArrowRight } from "lucide-react";
import { getSessionUser } from "@/lib/session";
import {
  getNonprofitByManager,
  getDonationsForNonprofit,
  getNeedsForNonprofit,
} from "@/lib/store";
import { formatMoney, statusIndex } from "@/lib/impact";
import { StatCard } from "@/components/stat-card";
import { DonationsTable } from "@/components/donations-table";

export default async function NonprofitDashboard() {
  const user = (await getSessionUser())!;
  const np = await getNonprofitByManager(user.id);

  if (!np) {
    return (
      <div className="rounded-xl border bg-card p-8 text-center text-muted-foreground">
        No nonprofit is linked to this account.
      </div>
    );
  }

  const [donations, needs] = await Promise.all([
    getDonationsForNonprofit(np.id),
    getNeedsForNonprofit(np.id),
  ]);

  const active = donations.filter((d) => d.status !== "CANCELLED");
  const receivedValue = active
    .filter((d) => statusIndex(d.status) >= statusIndex("RECEIVED"))
    .reduce((s, d) => s + d.totalValue, 0);
  const awaitingReceipt = active.filter((d) => d.status === "FULFILLED").length;
  const awaitingThanks = active.filter((d) => d.status === "RECEIVED").length;

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">{np.name}</h1>
          <p className="mt-1 max-w-2xl text-muted-foreground">{np.mission}</p>
        </div>
        <Link href="/nonprofit/needs" className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline">
          Manage needs <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard icon={Inbox} label="Incoming donations" value={active.length} sub="All time" accent="primary" />
        <StatCard icon={PackageCheck} label="Awaiting receipt" value={awaitingReceipt} sub="Confirm what arrived" accent="amber" />
        <StatCard icon={DollarSign} label="Value received" value={formatMoney(receivedValue)} sub="Confirmed donations" accent="emerald" />
        <StatCard icon={ListChecks} label="Open needs" value={needs.filter((n) => n.fulfilledQty < n.targetQty).length} sub={`${needs.length} on wishlist`} accent="violet" />
      </div>

      {(awaitingReceipt > 0 || awaitingThanks > 0) && (
        <div className="rounded-xl border border-accent/30 bg-accent/5 p-4 text-sm">
          <span className="font-medium text-foreground">Action needed: </span>
          <span className="text-muted-foreground">
            {awaitingReceipt > 0 && `${awaitingReceipt} donation(s) awaiting your receipt confirmation. `}
            {awaitingThanks > 0 && `${awaitingThanks} received donation(s) ready to acknowledge.`}
          </span>
        </div>
      )}

      <div>
        <h2 className="mb-3 text-lg font-semibold text-foreground">Incoming donations</h2>
        <DonationsTable donations={donations} linkBase="/nonprofit/donations" show="donor" />
      </div>
    </div>
  );
}
