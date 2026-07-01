"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Plus, Loader2, Trash2, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { PriorityBadge } from "@/components/status-badge";
import { CATEGORY_LABEL, TYPE_LABEL, formatNumber, PRIORITY_LABEL } from "@/lib/impact";
import { cn } from "@/lib/utils";
import { addNeedAction, updateNeedAction, deleteNeedAction } from "@/app/nonprofit/actions";
import type { CatalogItem, NeedPriority, NeedView } from "@/lib/types";

const PRIORITIES: NeedPriority[] = ["URGENT", "HIGH", "MEDIUM", "LOW"];

export function NeedsManager({
  needs,
  catalog,
}: {
  needs: NeedView[];
  catalog: CatalogItem[];
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [adding, setAdding] = useState(false);

  // add-form state
  const available = catalog.filter((c) => !needs.some((n) => n.catalogItemId === c.id));
  const [catalogItemId, setCatalogItemId] = useState(available[0]?.id ?? "");
  const [targetQty, setTargetQty] = useState("50");
  const [priority, setPriority] = useState<NeedPriority>("MEDIUM");
  const [note, setNote] = useState("");

  function run(fn: () => Promise<unknown>, msg: string, after?: () => void) {
    startTransition(async () => {
      try {
        await fn();
        toast.success(msg);
        after?.();
        router.refresh();
      } catch (e) {
        toast.error(e instanceof Error ? e.message : "Action failed.");
      }
    });
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-end">
        {!adding ? (
          <Button onClick={() => setAdding(true)} disabled={available.length === 0}>
            <Plus className="mr-2 h-4 w-4" /> Add need
          </Button>
        ) : (
          <Button variant="outline" onClick={() => setAdding(false)}>Cancel</Button>
        )}
      </div>

      {adding && (
        <div className="rounded-xl border bg-card p-5 shadow-sm">
          <h2 className="font-semibold text-card-foreground">New need</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="lg:col-span-2">
              <label className="text-sm font-medium">Item</label>
              <Select value={catalogItemId} onValueChange={setCatalogItemId}>
                <SelectTrigger className="mt-1.5"><SelectValue placeholder="Choose an item" /></SelectTrigger>
                <SelectContent>
                  {available.map((c) => (
                    <SelectItem key={c.id} value={c.id}>
                      {c.name} ({TYPE_LABEL[c.type]})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="text-sm font-medium">Target quantity</label>
              <Input
                type="number"
                min={1}
                value={targetQty}
                onChange={(e) => setTargetQty(e.target.value)}
                className="mt-1.5"
              />
            </div>
            <div>
              <label className="text-sm font-medium">Priority</label>
              <Select value={priority} onValueChange={(v) => setPriority(v as NeedPriority)}>
                <SelectTrigger className="mt-1.5"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {PRIORITIES.map((p) => (
                    <SelectItem key={p} value={p}>{PRIORITY_LABEL[p]}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="sm:col-span-2 lg:col-span-4">
              <label className="text-sm font-medium">Note (optional)</label>
              <Textarea value={note} onChange={(e) => setNote(e.target.value)} rows={2} className="mt-1.5" placeholder="Context for donors…" />
            </div>
          </div>
          <div className="mt-4 flex justify-end">
            <Button
              disabled={pending || !catalogItemId}
              onClick={() =>
                run(
                  () => addNeedAction({ catalogItemId, targetQty: parseInt(targetQty, 10) || 0, priority, note }),
                  "Need added",
                  () => { setAdding(false); setNote(""); setTargetQty("50"); }
                )
              }
            >
              {pending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Plus className="mr-2 h-4 w-4" />}
              Add to wishlist
            </Button>
          </div>
        </div>
      )}

      <div className="grid gap-4 md:grid-cols-2">
        {needs.map((n) => (
          <NeedCard key={n.id} need={n} pending={pending} run={run} />
        ))}
        {needs.length === 0 && (
          <div className="md:col-span-2 rounded-xl border border-dashed bg-card p-10 text-center text-muted-foreground">
            No needs yet. Add your first to start receiving in-kind donations.
          </div>
        )}
      </div>
    </div>
  );
}

function NeedCard({
  need,
  pending,
  run,
}: {
  need: NeedView;
  pending: boolean;
  run: (fn: () => Promise<unknown>, msg: string, after?: () => void) => void;
}) {
  const n = need;
  const pct = Math.min(100, Math.round((n.fulfilledQty / n.targetQty) * 100));
  const [editing, setEditing] = useState(false);
  const [targetQty, setTargetQty] = useState(String(n.targetQty));
  const [priority, setPriority] = useState<NeedPriority>(n.priority);

  return (
    <div className="rounded-xl border bg-card p-5 shadow-sm">
      <div className="flex items-start justify-between gap-2">
        <div>
          <div className="font-medium text-foreground">{n.catalogItem.name}</div>
          <div className="text-xs text-muted-foreground">
            {TYPE_LABEL[n.catalogItem.type]} · {CATEGORY_LABEL[n.catalogItem.category]}
          </div>
        </div>
        <PriorityBadge priority={n.priority} />
      </div>

      <div className="mt-3">
        <div className="flex justify-between text-xs text-muted-foreground">
          <span>{n.fulfilledQty} of {n.targetQty} fulfilled</span>
          <span>{pct}%</span>
        </div>
        <div className="mt-1 h-2 overflow-hidden rounded-full bg-secondary">
          <div className={cn("h-full rounded-full", pct >= 100 ? "bg-emerald-500" : "bg-primary")} style={{ width: `${pct}%` }} />
        </div>
      </div>

      <div className="mt-3 flex items-center gap-1 text-xs text-emerald-700">
        <Sparkles className="h-3 w-3" />
        {formatNumber(n.catalogItem.impactPerUnit)} {n.catalogItem.impactMetric} per {n.catalogItem.unit}
      </div>

      {n.note && <p className="mt-2 text-sm text-muted-foreground">{n.note}</p>}

      {editing ? (
        <div className="mt-4 space-y-3 border-t pt-3">
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="text-xs text-muted-foreground">Target</label>
              <Input type="number" min={1} value={targetQty} onChange={(e) => setTargetQty(e.target.value)} className="mt-1 h-9" />
            </div>
            <div>
              <label className="text-xs text-muted-foreground">Priority</label>
              <Select value={priority} onValueChange={(v) => setPriority(v as NeedPriority)}>
                <SelectTrigger className="mt-1 h-9"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {PRIORITIES.map((p) => <SelectItem key={p} value={p}>{PRIORITY_LABEL[p]}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="flex gap-2">
            <Button
              size="sm"
              disabled={pending}
              onClick={() =>
                run(
                  () => updateNeedAction(n.id, { targetQty: parseInt(targetQty, 10) || n.targetQty, priority }),
                  "Need updated",
                  () => setEditing(false)
                )
              }
            >
              {pending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
              Save
            </Button>
            <Button size="sm" variant="outline" onClick={() => setEditing(false)}>Cancel</Button>
          </div>
        </div>
      ) : (
        <div className="mt-4 flex items-center gap-2 border-t pt-3">
          <Button size="sm" variant="outline" onClick={() => setEditing(true)}>Edit</Button>
          <Button
            size="sm"
            variant="ghost"
            className="text-muted-foreground hover:text-destructive"
            disabled={pending}
            onClick={() => run(() => deleteNeedAction(n.id), "Need removed")}
          >
            <Trash2 className="mr-1.5 h-4 w-4" /> Remove
          </Button>
        </div>
      )}
    </div>
  );
}
