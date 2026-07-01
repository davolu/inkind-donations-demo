import { requireRole } from "@/lib/session";
import { AppHeader } from "@/components/app-header";
import type { NavItem } from "@/components/app-nav";

const NAV: NavItem[] = [
  { href: "/admin", label: "Overview" },
  { href: "/admin/donations", label: "Donations" },
  { href: "/admin/purchase-orders", label: "Purchase Orders" },
  { href: "/admin/nonprofits", label: "Nonprofits" },
  { href: "/admin/donors", label: "Donors" },
];

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await requireRole(["ADMIN"]);
  return (
    <div className="min-h-screen">
      <AppHeader items={NAV} userName={user.name} roleLabel="Admin" />
      <main className="container py-8">{children}</main>
    </div>
  );
}
