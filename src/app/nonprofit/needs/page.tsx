import { getSessionUser } from "@/lib/session";
import { getNonprofitByManager, getNeedsForNonprofit, getCatalog } from "@/lib/store";
import { NeedsManager } from "@/components/nonprofit/needs-manager";

export default async function NeedsPage() {
  const user = (await getSessionUser())!;
  const np = await getNonprofitByManager(user.id);
  if (!np) {
    return (
      <div className="rounded-xl border bg-card p-8 text-center text-muted-foreground">
        No nonprofit is linked to this account.
      </div>
    );
  }
  const [needs, catalog] = await Promise.all([
    getNeedsForNonprofit(np.id),
    getCatalog(),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">Our needs</h1>
        <p className="mt-1 text-muted-foreground">
          Publish what you need. Donors see this wishlist when they give.
        </p>
      </div>
      <NeedsManager needs={needs} catalog={catalog} />
    </div>
  );
}
