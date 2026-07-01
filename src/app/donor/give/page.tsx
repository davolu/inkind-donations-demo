import { getCatalog, getNonprofits, getAllNeeds } from "@/lib/store";
import { DonationBuilder } from "@/components/donor/donation-builder";

export default async function GivePage({
  searchParams,
}: {
  searchParams: { nonprofit?: string };
}) {
  const [catalog, nonprofits, needs] = await Promise.all([
    getCatalog(),
    getNonprofits(),
    getAllNeeds(),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">Give in kind</h1>
        <p className="mt-1 text-muted-foreground">
          Choose a nonprofit, pledge goods or services from the catalog, and we handle procurement and fulfilment.
        </p>
      </div>
      <DonationBuilder
        catalog={catalog}
        nonprofits={nonprofits}
        needs={needs}
        initialNonprofitId={searchParams.nonprofit}
      />
    </div>
  );
}
