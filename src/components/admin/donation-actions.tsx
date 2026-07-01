"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Loader2, Truck, CheckCircle2, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { markFulfilledAction } from "@/app/admin/actions";
import type { DonationStatus } from "@/lib/types";

export function AdminDonationActions({
  id,
  number,
  status,
  hasPo,
}: {
  id: string;
  number: string;
  status: DonationStatus;
  hasPo: boolean;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  function run(fn: () => Promise<unknown>, msg: string) {
    startTransition(async () => {
      try {
        await fn();
        toast.success(msg);
        router.refresh();
      } catch (e) {
        toast.error(e instanceof Error ? e.message : "Action failed.");
      }
    });
  }

  if (status === "PROCURING" || status === "PLEDGED") {
    return (
      <div>
        <h2 className="text-sm font-semibold text-card-foreground">Advance fulfilment</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          {hasPo
            ? "Mark the supplier order shipped and the donation fulfilled."
            : "Mark this service donation delivered (fulfilled)."}
        </p>
        <Button
          className="mt-3 w-full"
          disabled={pending}
          onClick={() => run(() => markFulfilledAction(id), `${number} marked fulfilled`)}
        >
          {pending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Truck className="mr-2 h-4 w-4" />}
          {hasPo ? "Ship & mark fulfilled" : "Mark fulfilled"}
        </Button>
      </div>
    );
  }

  return (
    <div className="flex items-start gap-2 text-sm text-muted-foreground">
      {status === "ACKNOWLEDGED" || status === "RECEIVED" ? (
        <CheckCircle2 className="mt-0.5 h-4 w-4 text-emerald-600" />
      ) : (
        <Clock className="mt-0.5 h-4 w-4" />
      )}
      <span>
        {status === "FULFILLED" && "Fulfilled — awaiting the nonprofit's receipt confirmation."}
        {status === "RECEIVED" && "Received by the nonprofit — awaiting their acknowledgment."}
        {status === "ACKNOWLEDGED" && "Complete — the donation was acknowledged."}
        {status === "CANCELLED" && "This donation was cancelled."}
      </span>
    </div>
  );
}
