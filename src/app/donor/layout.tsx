import { requireRole } from "@/lib/session";
import { AppHeader } from "@/components/app-header";
import type { NavItem } from "@/components/app-nav";

const NAV: NavItem[] = [
  { href: "/donor", label: "Dashboard" },
  { href: "/donor/give", label: "Give" },
  { href: "/donor/donations", label: "My Donations" },
];

export default async function DonorLayout({ children }: { children: React.ReactNode }) {
  const user = await requireRole(["DONOR"]);
  return (
    <div className="min-h-screen">
      <AppHeader items={NAV} userName={user.name} roleLabel="Donor" />
      <main className="container py-8">{children}</main>
    </div>
  );
}
