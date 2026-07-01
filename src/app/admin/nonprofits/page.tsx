import { Building2, MapPin } from "lucide-react";
import { getNonprofitsWithStats } from "@/lib/store";
import { CATEGORY_LABEL, formatMoney } from "@/lib/impact";

export default async function AdminNonprofitsPage() {
  const nonprofits = await getNonprofitsWithStats();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">Partner nonprofits</h1>
        <p className="mt-1 text-muted-foreground">Recipient organizations and their activity.</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {nonprofits.map((n) => (
          <div key={n.id} className="rounded-xl border bg-card p-5 shadow-sm">
            <div className="flex items-start gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <Building2 className="h-5 w-5" />
              </span>
              <div className="min-w-0">
                <div className="font-semibold text-foreground">{n.name}</div>
                <div className="flex items-center gap-1 text-xs text-muted-foreground">
                  <MapPin className="h-3 w-3" /> {n.city}, {n.state} · {CATEGORY_LABEL[n.category]}
                </div>
              </div>
            </div>
            <p className="mt-3 text-sm text-muted-foreground">{n.mission}</p>
            <div className="mt-4 grid grid-cols-3 gap-2 border-t pt-3 text-center">
              <Stat label="Needs" value={n.needCount} />
              <Stat label="Donations" value={n.donationCount} />
              <Stat label="Value" value={formatMoney(n.receivedValue)} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string | number }) {
  return (
    <div>
      <div className="text-lg font-bold text-foreground">{value}</div>
      <div className="text-xs text-muted-foreground">{label}</div>
    </div>
  );
}
