"use server";

import { revalidatePath } from "next/cache";
import { getSessionUser } from "@/lib/session";
import {
  getNonprofitByManager,
  getDonation,
  confirmReceipt,
  acknowledgeDonation,
  addNeed,
  updateNeed,
  deleteNeed,
  getNeedsForNonprofit,
} from "@/lib/store";
import type { NeedPriority } from "@/lib/types";

async function requireNonprofit() {
  const user = await getSessionUser();
  if (!user || user.role !== "NONPROFIT") throw new Error("Not authorized.");
  const np = await getNonprofitByManager(user.id);
  if (!np) throw new Error("No nonprofit is linked to this account.");
  return { user, np };
}

function revalidateAll(id?: string) {
  revalidatePath("/nonprofit");
  revalidatePath("/nonprofit/needs");
  if (id) revalidatePath(`/nonprofit/donations/${id}`);
}

/** Confirm a fulfilled donation arrived (FULFILLED -> RECEIVED). */
export async function confirmReceiptAction(id: string) {
  const { np } = await requireNonprofit();
  const d = await getDonation(id);
  if (!d || d.nonprofitId !== np.id) throw new Error("Donation not found.");
  await confirmReceipt(id);
  revalidateAll(id);
}

/** Send a thank-you (RECEIVED -> ACKNOWLEDGED). */
export async function acknowledgeAction(id: string, message: string) {
  const { user, np } = await requireNonprofit();
  const d = await getDonation(id);
  if (!d || d.nonprofitId !== np.id) throw new Error("Donation not found.");
  const msg = message.trim();
  if (!msg) throw new Error("Write a short thank-you message.");
  await acknowledgeDonation(id, msg, `${user.name}, ${np.name}`);
  revalidateAll(id);
}

export async function addNeedAction(input: {
  catalogItemId: string;
  targetQty: number;
  priority: NeedPriority;
  note: string;
}) {
  const { np } = await requireNonprofit();
  if (!input.catalogItemId) throw new Error("Choose an item.");
  if (!input.targetQty || input.targetQty <= 0) throw new Error("Enter a target quantity.");
  // prevent duplicate need for the same item
  const existing = await getNeedsForNonprofit(np.id);
  if (existing.some((n) => n.catalogItemId === input.catalogItemId)) {
    throw new Error("That item is already on your needs list.");
  }
  await addNeed({
    nonprofitId: np.id,
    catalogItemId: input.catalogItemId,
    targetQty: input.targetQty,
    priority: input.priority,
    note: input.note,
  });
  revalidateAll();
}

export async function updateNeedAction(
  id: string,
  data: { targetQty?: number; priority?: NeedPriority; note?: string }
) {
  await requireNonprofit();
  await updateNeed(id, data);
  revalidateAll();
}

export async function deleteNeedAction(id: string) {
  await requireNonprofit();
  await deleteNeed(id);
  revalidateAll();
}
