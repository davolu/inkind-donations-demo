import { notFound } from "next/navigation";
import { getSessionUser } from "@/lib/session";
import { getDonation } from "@/lib/store";
import { DonationDetail } from "@/components/donation-detail";
import { ToastOnMount } from "@/components/toast-on-mount";

export default async function DonorDonationPage({
  params,
  searchParams,
}: {
  params: { id: string };
  searchParams: { new?: string };
}) {
  const user = (await getSessionUser())!;
  const donation = await getDonation(params.id);
  if (!donation || donation.donorId !== user.id) notFound();

  return (
    <>
      {searchParams.new && <ToastOnMount message="Donation pledged — procurement started" />}
      <DonationDetail
        donation={donation}
        backHref="/donor/donations"
        backLabel="Back to my donations"
        perspective="donor"
      />
    </>
  );
}
