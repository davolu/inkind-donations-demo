import { requireRole } from "@/lib/session";
import { AppHeader } from "@/components/app-header";
import type { NavItem } from "@/components/app-nav";

const NAV: NavItem[] = [
  { href: "/nonprofit", label: "Dashboard" },
  { href: "/nonprofit/needs", label: "Our Needs" },
];

export default async function NonprofitLayout({ children }: { children: React.ReactNode }) {
  const user = await requireRole(["NONPROFIT"]);
  return (
    <div className="min-h-screen">
      <AppHeader items={NAV} userName={user.name} roleLabel="Nonprofit" />
      <main className="container py-8">{children}</main>
    </div>
  );
}
