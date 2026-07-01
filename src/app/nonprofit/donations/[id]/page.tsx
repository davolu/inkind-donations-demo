import { notFound } from "next/navigation";
import { getSessionUser } from "@/lib/session";
import { getNonprofitByManager, getDonation } from "@/lib/store";
import { DonationDetail } from "@/components/donation-detail";
import { NonprofitDonationActions } from "@/components/nonprofit/donation-actions";
import { formatNumber } from "@/lib/impact";

export default async function NonprofitDonationPage({
  params,
}: {
  params: { id: string };
}) {
  const user = (await getSessionUser())!;
  const np = await getNonprofitByManager(user.id);
  const donation = await getDonation(params.id);
  if (!np || !donation || donation.nonprofitId !== np.id) notFound();

  const impactSummary = donation.lines
    .map((l) => `${formatNumber(l.impactValue)} ${l.impactMetric}`)
    .join(", ");
  const suggested = `Thank you, ${donation.donor.name.split(" ")[0]}! Your gift of ${donation.itemCount} items helped provide ${impactSummary} for the families we serve. We're deeply grateful. — ${user.name}, ${np.name}`;

  return (
    <DonationDetail
      donation={donation}
      backHref="/nonprofit"
      backLabel="Back to dashboard"
      perspective="nonprofit"
      actions={
        <NonprofitDonationActions
          id={donation.id}
          number={donation.number}
          status={donation.status}
          donorName={donation.donor.name}
          suggested={suggested}
        />
      }
    />
  );
}
