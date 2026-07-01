"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  Plus,
  Minus,
  Loader2,
  Sparkles,
  Search,
  HeartHandshake,
  Trash2,
  PackageCheck,
} from "lucide-react";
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
import {
  CATEGORY_LABEL,
  TYPE_LABEL,
  formatMoney,
  formatNumber,
} from "@/lib/impact";
import { cn } from "@/lib/utils";
import { submitDonation } from "@/app/donor/actions";
import type { CatalogItem, ItemType, NeedView, Nonprofit } from "@/lib/types";

export function DonationBuilder({
  catalog,
  nonprofits,
  needs,
  initialNonprofitId,
}: {
  catalog: CatalogItem[];
  nonprofits: Nonprofit[];
  needs: NeedView[];
  initialNonprofitId?: string;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  const [nonprofitId, setNonprofitId] = useState(
    initialNonprofitId && nonprofits.some((n) => n.id === initialNonprofitId)
      ? initialNonprofitId
      : nonprofits[0]?.id ?? ""
  );
  const [qty, setQty] = useState<Record<string, number>>({});
  const [note, setNote] = useState("");
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState<"ALL" | ItemType>("ALL");

  const byId = useMemo(() => Object.fromEntries(catalog.map((c) => [c.id, c])), [catalog]);
  const npNeeds = useMemo(
    () => needs.filter((n) => n.nonprofitId === nonprofitId && n.fulfilledQty < n.targetQty),
    [needs, nonprofitId]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return catalog.filter((c) => {
      if (typeFilter !== "ALL" && c.type !== typeFilter) return false;
      if (!q) return true;
      return (
        c.name.toLowerCase().includes(q) ||
        CATEGORY_LABEL[c.category].toLowerCase().includes(q)
      );
    });
  }, [catalog, search, typeFilter]);

  const cart = Object.entries(qty).filter(([, q]) => q > 0);
  const totalValue = cart.reduce((s, [id, q]) => s + (byId[id]?.unitValue ?? 0) * q, 0);
  const totalItems = cart.reduce((s, [, q]) => s + q, 0);

  const impact = useMemo(() => {
    const map = new Map<string, number>();
    for (const [id, q] of cart) {
      const c = byId[id];
      if (!c) continue;
      map.set(c.impactMetric, (map.get(c.impactMetric) ?? 0) + c.impactPerUnit * q);
    }
    return Array.from(map.entries()).sort((a, b) => b[1] - a[1]);
  }, [cart, byId]);

  function setItem(id: string, n: number) {
    setQty((p) => ({ ...p, [id]: Math.max(0, n) }));
  }

  function submit() {
    if (!nonprofitId) return toast.error("Choose a nonprofit to support.");
    if (cart.length === 0) return toast.error("Add at least one item to donate.");
    startTransition(async () => {
      try {
        await submitDonation({
          nonprofitId,
          donorNote: note,
          lines: cart.map(([catalogItemId, quantity]) => ({ catalogItemId, quantity })),
        });
        // submitDonation redirects on success.
      } catch (e) {
        if (e && typeof e === "object" && "digest" in e) {
          toast.success("Donation pledged — procurement started");
          throw e; // let Next handle the redirect
        }
        toast.error(e instanceof Error ? e.message : "Could not submit donation.");
      }
    });
  }

  const selectedNp = nonprofits.find((n) => n.id === nonprofitId);

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      {/* Left: nonprofit + catalog */}
      <div className="space-y-5 lg:col-span-2">
        <div className="rounded-xl border bg-card p-5 shadow-sm">
          <label className="text-sm font-medium text-foreground">Recipient nonprofit</label>
          <Select value={nonprofitId} onValueChange={setNonprofitId}>
            <SelectTrigger className="mt-2">
              <SelectValue placeholder="Choose a nonprofit" />
            </SelectTrigger>
            <SelectContent>
              {nonprofits.map((n) => (
                <SelectItem key={n.id} value={n.id}>
                  {n.name} — {n.city}, {n.state}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {selectedNp && (
            <p className="mt-2 text-sm text-muted-foreground">{selectedNp.mission}</p>
          )}

          {npNeeds.length > 0 && (
            <div className="mt-4">
              <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                <HeartHandshake className="h-3.5 w-3.5" /> Their current needs
              </div>
              <div className="mt-2 flex flex-wrap gap-2">
                {npNeeds.map((n) => {
                  const remaining = n.targetQty - n.fulfilledQty;
                  return (
                    <button
                      key={n.id}
                      onClick={() => setItem(n.catalogItemId, Math.min(remaining, (qty[n.catalogItemId] ?? 0) + Math.max(1, Math.round(remaining / 4))))}
                      className="group inline-flex items-center gap-2 rounded-full border bg-secondary/40 px-3 py-1.5 text-sm transition-colors hover:bg-secondary"
                    >
                      <PriorityBadge priority={n.priority} />
                      <span className="font-medium text-foreground">{n.catalogItem.name}</span>
                      <span className="text-xs text-muted-foreground">{remaining} needed</span>
                      <Plus className="h-3.5 w-3.5 text-primary opacity-60 group-hover:opacity-100" />
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Catalog */}
        <div className="rounded-xl border bg-card p-5 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-semibold text-card-foreground">Catalog</h2>
            <div className="flex items-center gap-2">
              <div className="flex rounded-md border p-0.5">
                {(["ALL", "GOODS", "SERVICE"] as const).map((t) => (
                  <button
                    key={t}
                    onClick={() => setTypeFilter(t)}
                    className={cn(
                      "rounded px-2.5 py-1 text-xs font-medium transition-colors",
                      typeFilter === t ? "bg-secondary text-foreground" : "text-muted-foreground hover:text-foreground"
                    )}
                  >
                    {t === "ALL" ? "All" : TYPE_LABEL[t]}
                  </button>
                ))}
              </div>
              <div className="relative">
                <Search className="absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search…"
                  className="h-9 w-40 pl-8"
                />
              </div>
            </div>
          </div>

          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {filtered.map((c) => {
              const n = qty[c.id] ?? 0;
              return (
                <div
                  key={c.id}
                  className={cn(
                    "rounded-lg border p-3 transition-colors",
                    n > 0 ? "border-primary/40 bg-primary/5" : "bg-card"
                  )}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="truncate text-sm font-medium text-foreground">{c.name}</div>
                      <div className="mt-0.5 flex items-center gap-1.5 text-xs text-muted-foreground">
                        <span className={cn("rounded px-1.5 py-0.5 text-[10px] font-medium", c.type === "SERVICE" ? "bg-violet-100 text-violet-700" : "bg-secondary text-secondary-foreground")}>
                          {TYPE_LABEL[c.type]}
                        </span>
                        {formatMoney(c.unitValue)}/{c.unit}
                      </div>
                    </div>
                  </div>
                  <p className="mt-1.5 line-clamp-2 text-xs text-muted-foreground">{c.description}</p>
                  <div className="mt-2 flex items-center justify-between">
                    <span className="inline-flex items-center gap-1 text-xs text-emerald-700">
                      <Sparkles className="h-3 w-3" />
                      {formatNumber(c.impactPerUnit)} {c.impactMetric}/{c.unit}
                    </span>
                    {n > 0 ? (
                      <div className="flex items-center gap-1.5">
                        <Button size="icon" variant="outline" className="h-7 w-7" onClick={() => setItem(c.id, n - 1)}>
                          <Minus className="h-3.5 w-3.5" />
                        </Button>
                        <input
                          value={n}
                          onChange={(e) => setItem(c.id, parseInt(e.target.value || "0", 10) || 0)}
                          className="h-7 w-12 rounded-md border bg-background text-center text-sm"
                        />
                        <Button size="icon" variant="outline" className="h-7 w-7" onClick={() => setItem(c.id, n + 1)}>
                          <Plus className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    ) : (
                      <Button size="sm" variant="outline" className="h-7" onClick={() => setItem(c.id, 1)}>
                        <Plus className="mr-1 h-3.5 w-3.5" /> Add
                      </Button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
          {filtered.length === 0 && (
            <p className="py-8 text-center text-sm text-muted-foreground">No items match your search.</p>
          )}
        </div>
      </div>

      {/* Right: summary */}
      <div className="lg:col-span-1">
        <div className="sticky top-20 rounded-xl border bg-card p-5 shadow-sm">
          <h2 className="font-semibold text-card-foreground">Your donation</h2>
          {cart.length === 0 ? (
            <p className="mt-3 text-sm text-muted-foreground">
              Add items from the catalog or pick from the nonprofit&apos;s needs.
            </p>
          ) : (
            <div className="mt-3 space-y-2">
              {cart.map(([id, q]) => {
                const c = byId[id];
                return (
                  <div key={id} className="flex items-center justify-between gap-2 text-sm">
                    <span className="min-w-0 truncate">
                      <span className="text-muted-foreground">{q}× </span>
                      {c?.name}
                    </span>
                    <span className="flex items-center gap-2">
                      <span className="font-medium">{formatMoney((c?.unitValue ?? 0) * q)}</span>
                      <button onClick={() => setItem(id, 0)} className="text-muted-foreground hover:text-destructive">
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </span>
                  </div>
                );
              })}
            </div>
          )}

          <div className="mt-4 space-y-1 border-t pt-4 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Items</span>
              <span className="font-medium">{totalItems}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Total value</span>
              <span className="font-semibold text-foreground">{formatMoney(totalValue)}</span>
            </div>
          </div>

          {impact.length > 0 && (
            <div className="mt-4 rounded-lg bg-emerald-50 p-3">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-800">
                <Sparkles className="h-3.5 w-3.5" /> Projected impact
              </div>
              <div className="mt-2 space-y-1">
                {impact.map(([metric, value]) => (
                  <div key={metric} className="flex justify-between text-sm text-emerald-900">
                    <span className="capitalize">{metric}</span>
                    <span className="font-semibold">{formatNumber(value)}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="mt-4">
            <label className="text-sm font-medium text-foreground">Note to the nonprofit (optional)</label>
            <Textarea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Add a personal message…"
              className="mt-1.5"
              rows={3}
            />
          </div>

          <Button className="mt-4 w-full" onClick={submit} disabled={pending || cart.length === 0}>
            {pending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <PackageCheck className="mr-2 h-4 w-4" />}
            Pledge donation
          </Button>
          <p className="mt-2 text-center text-[11px] text-muted-foreground">
            Goods auto-create a purchase order to a supplier.
          </p>
        </div>
      </div>
    </div>
  );
}
