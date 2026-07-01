"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Loader2, PackageCheck, MessageSquareHeart, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { confirmReceiptAction, acknowledgeAction } from "@/app/nonprofit/actions";
import type { DonationStatus } from "@/lib/types";

export function NonprofitDonationActions({
  id,
  number,
  status,
  donorName,
  suggested,
}: {
  id: string;
  number: string;
  status: DonationStatus;
  donorName: string;
  suggested: string;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [ackOpen, setAckOpen] = useState(false);
  const [message, setMessage] = useState(suggested);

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

  if (status === "FULFILLED") {
    return (
      <div>
        <h2 className="text-sm font-semibold text-card-foreground">Confirm receipt</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Mark this donation as received once the items arrive. This credits your matching needs.
        </p>
        <Button
          className="mt-3 w-full"
          disabled={pending}
          onClick={() => run(() => confirmReceiptAction(id), `${number} marked received`)}
        >
          {pending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <PackageCheck className="mr-2 h-4 w-4" />}
          Confirm receipt
        </Button>
      </div>
    );
  }

  if (status === "RECEIVED") {
    return (
      <div>
        <h2 className="text-sm font-semibold text-card-foreground">Send a thank-you</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Acknowledge {donorName}&apos;s gift. They&apos;ll see your message on their donation.
        </p>
        <Button className="mt-3 w-full" disabled={pending} onClick={() => setAckOpen(true)}>
          <MessageSquareHeart className="mr-2 h-4 w-4" /> Acknowledge donation
        </Button>

        <Dialog open={ackOpen} onOpenChange={setAckOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Thank {donorName}</DialogTitle>
              <DialogDescription>
                A short, warm note goes a long way. This is shown to the donor.
              </DialogDescription>
            </DialogHeader>
            <Textarea value={message} onChange={(e) => setMessage(e.target.value)} rows={5} />
            <DialogFooter>
              <Button variant="outline" onClick={() => setAckOpen(false)} disabled={pending}>
                Cancel
              </Button>
              <Button
                disabled={pending}
                onClick={() =>
                  run(async () => {
                    await acknowledgeAction(id, message);
                    setAckOpen(false);
                  }, "Thank-you sent")
                }
              >
                {pending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <MessageSquareHeart className="mr-2 h-4 w-4" />}
                Send thank-you
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    );
  }

  // PLEDGED / PROCURING (in flight) or ACKNOWLEDGED (complete)
  return (
    <div className="flex items-start gap-2 text-sm text-muted-foreground">
      <CheckCircle2 className="mt-0.5 h-4 w-4 text-emerald-600" />
      <span>
        {status === "ACKNOWLEDGED"
          ? "You've acknowledged this donation — nothing more to do."
          : "This donation is in procurement / fulfilment. You'll confirm receipt once it arrives."}
      </span>
    </div>
  );
}
