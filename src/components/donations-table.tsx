"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { StatusBadge } from "@/components/status-badge";
import { STATUS_LABEL, formatMoney, formatDate } from "@/lib/impact";
import { cn } from "@/lib/utils";
import type { DonationStatus, DonationView } from "@/lib/types";

const FILTERS: ("ALL" | DonationStatus)[] = [
  "ALL",
  "PLEDGED",
  "PROCURING",
  "FULFILLED",
  "RECEIVED",
  "ACKNOWLEDGED",
];

export function DonationsTable({
  donations,
  linkBase,
  show = "nonprofit",
}: {
  donations: DonationView[];
  linkBase: string;
  show?: "nonprofit" | "donor";
}) {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<"ALL" | DonationStatus>("ALL");

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return donations.filter((d) => {
      if (status !== "ALL" && d.status !== status) return false;
      if (!q) return true;
      return (
        d.number.toLowerCase().includes(q) ||
        d.nonprofit.name.toLowerCase().includes(q) ||
        d.donor.name.toLowerCase().includes(q) ||
        d.lines.some((l) => l.catalogItem.name.toLowerCase().includes(q))
      );
    });
  }, [donations, search, status]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <div className="relative">
          <Search className="absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search donations…"
            className="h-9 w-64 pl-8"
          />
        </div>
        <div className="flex flex-wrap gap-1">
          {FILTERS.map((f) => (
            <button
              key={f}
              onClick={() => setStatus(f)}
              className={cn(
                "rounded-full px-3 py-1 text-xs font-medium transition-colors",
                status === f
                  ? "bg-primary text-primary-foreground"
                  : "bg-secondary/60 text-muted-foreground hover:bg-secondary"
              )}
            >
              {f === "ALL" ? "All" : STATUS_LABEL[f]}
            </button>
          ))}
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border bg-card shadow-sm">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b bg-secondary/40 text-left text-xs uppercase tracking-wide text-muted-foreground">
              <th className="px-4 py-2.5 font-medium">Donation</th>
              <th className="px-4 py-2.5 font-medium">{show === "donor" ? "Donor" : "Nonprofit"}</th>
              <th className="hidden px-4 py-2.5 font-medium md:table-cell">Items</th>
              <th className="px-4 py-2.5 text-right font-medium">Value</th>
              <th className="px-4 py-2.5 font-medium">Status</th>
              <th className="hidden px-4 py-2.5 font-medium sm:table-cell">Pledged</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {filtered.map((d) => (
              <tr key={d.id} className="group cursor-pointer transition-colors hover:bg-secondary/30">
                <td className="px-4 py-3">
                  <Link href={`${linkBase}/${d.id}`} className="block font-mono text-xs font-medium text-primary group-hover:underline">
                    {d.number}
                  </Link>
                </td>
                <td className="px-4 py-3">
                  <Link href={`${linkBase}/${d.id}`} className="block font-medium text-foreground">
                    {show === "donor" ? d.donor.name : d.nonprofit.name}
                  </Link>
                </td>
                <td className="hidden px-4 py-3 text-muted-foreground md:table-cell">
                  <Link href={`${linkBase}/${d.id}`} className="block max-w-[260px] truncate">
                    {d.lines.map((l) => `${l.quantity}× ${l.catalogItem.name}`).join(", ")}
                  </Link>
                </td>
                <td className="px-4 py-3 text-right font-medium">{formatMoney(d.totalValue)}</td>
                <td className="px-4 py-3"><StatusBadge status={d.status} /></td>
                <td className="hidden px-4 py-3 text-muted-foreground sm:table-cell">{formatDate(d.pledgedAt)}</td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={6} className="px-4 py-10 text-center text-muted-foreground">
                  No donations match your filters.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
