import { getAllDonations } from "@/lib/store";
import { DonationsTable } from "@/components/donations-table";

export default async function AdminDonationsPage() {
  const donations = await getAllDonations();
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">All donations</h1>
        <p className="mt-1 text-muted-foreground">
          Every in-kind donation across all donors and nonprofits.
        </p>
      </div>
      <DonationsTable donations={donations} linkBase="/admin/donations" show="donor" />
    </div>
  );
}
