import { notFound } from "next/navigation";
import { getDonation } from "@/lib/store";
import { DonationDetail } from "@/components/donation-detail";
import { AdminDonationActions } from "@/components/admin/donation-actions";

export default async function AdminDonationPage({ params }: { params: { id: string } }) {
  const donation = await getDonation(params.id);
  if (!donation) notFound();

  return (
    <DonationDetail
      donation={donation}
      backHref="/admin/donations"
      backLabel="Back to all donations"
      perspective="admin"
      actions={
        <AdminDonationActions
          id={donation.id}
          number={donation.number}
          status={donation.status}
          hasPo={!!donation.purchaseOrder}
        />
      }
    />
  );
}
