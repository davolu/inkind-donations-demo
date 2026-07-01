import { User as UserIcon } from "lucide-react";
import { getDonorsWithStats } from "@/lib/store";
import { formatMoney } from "@/lib/impact";

export default async function AdminDonorsPage() {
  const donors = await getDonorsWithStats();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">Donors</h1>
        <p className="mt-1 text-muted-foreground">Everyone giving goods and services through Kindwell.</p>
      </div>

      <div className="overflow-hidden rounded-xl border bg-card shadow-sm">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b bg-secondary/40 text-left text-xs uppercase tracking-wide text-muted-foreground">
              <th className="px-4 py-2.5 font-medium">Donor</th>
              <th className="px-4 py-2.5 font-medium">Email</th>
              <th className="hidden px-4 py-2.5 font-medium sm:table-cell">Organization</th>
              <th className="px-4 py-2.5 text-right font-medium">Donations</th>
              <th className="px-4 py-2.5 text-right font-medium">Total value</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {donors.map((d) => (
              <tr key={d.id} className="hover:bg-secondary/30">
                <td className="px-4 py-3">
                  <span className="inline-flex items-center gap-2 font-medium text-foreground">
                    <span className="flex h-7 w-7 items-center justify-center rounded-full bg-primary/10 text-primary">
                      <UserIcon className="h-3.5 w-3.5" />
                    </span>
                    {d.name}
                  </span>
                </td>
                <td className="px-4 py-3 text-muted-foreground">{d.email}</td>
                <td className="hidden px-4 py-3 text-muted-foreground sm:table-cell">{d.company ?? "—"}</td>
                <td className="px-4 py-3 text-right font-medium">{d.donationCount}</td>
                <td className="px-4 py-3 text-right font-medium">{formatMoney(d.totalValue)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
