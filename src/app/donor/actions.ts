"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { getSessionUser } from "@/lib/session";
import { createDonation, getNonprofit } from "@/lib/store";

export interface SubmitDonationInput {
  nonprofitId: string;
  donorNote: string;
  lines: { catalogItemId: string; quantity: number }[];
}

export async function submitDonation(input: SubmitDonationInput) {
  const user = await getSessionUser();
  if (!user || user.role !== "DONOR") {
    throw new Error("Only donors can pledge donations.");
  }
  const np = await getNonprofit(input.nonprofitId);
  if (!np) throw new Error("Choose a nonprofit to support.");

  const lines = input.lines.filter((l) => l.catalogItemId && l.quantity > 0);
  if (lines.length === 0) throw new Error("Add at least one item to donate.");

  const id = await createDonation({
    donorId: user.id,
    nonprofitId: input.nonprofitId,
    donorNote: input.donorNote,
    lines,
  });

  revalidatePath("/donor");
  revalidatePath("/donor/donations");
  redirect(`/donor/donations/${id}?new=1`);
}
