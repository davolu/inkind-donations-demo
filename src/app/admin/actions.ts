"use server";

import { revalidatePath } from "next/cache";
import { getSessionUser } from "@/lib/session";
import { markFulfilled } from "@/lib/store";

async function requireAdmin() {
  const user = await getSessionUser();
  if (!user || user.role !== "ADMIN") throw new Error("Not authorized.");
  return user;
}

/**
 * Admin advances a donation to FULFILLED. For goods this ships the
 * auto-generated purchase order (PO -> SHIPPED); services skip the PO.
 */
export async function markFulfilledAction(id: string) {
  await requireAdmin();
  await markFulfilled(id);
  revalidatePath("/admin");
  revalidatePath("/admin/donations");
  revalidatePath(`/admin/donations/${id}`);
  revalidatePath("/admin/purchase-orders");
}
