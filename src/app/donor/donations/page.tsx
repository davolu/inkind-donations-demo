import Link from "next/link";
import { Gift } from "lucide-react";
import { getSessionUser } from "@/lib/session";
import { getDonationsForDonor } from "@/lib/store";
import { DonationsTable } from "@/components/donations-table";
import { Button } from "@/components/ui/button";

export default async function MyDonationsPage() {
  const user = (await getSessionUser())!;
  const donations = await getDonationsForDonor(user.id);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">My donations</h1>
          <p className="mt-1 text-muted-foreground">
            Track each donation from pledge through acknowledgment.
          </p>
        </div>
        <Link href="/donor/give">
          <Button><Gift className="mr-2 h-4 w-4" /> New donation</Button>
        </Link>
      </div>
      <DonationsTable donations={donations} linkBase="/donor/donations" show="nonprofit" />
    </div>
  );
}
