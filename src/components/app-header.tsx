import { Brand } from "@/components/brand";
import { AppNav, type NavItem } from "@/components/app-nav";
import { SignOutButton } from "@/components/sign-out-button";

export function AppHeader({
  items,
  userName,
  roleLabel,
}: {
  items: NavItem[];
  userName: string;
  roleLabel: string;
}) {
  return (
    <header className="sticky top-0 z-20 border-b bg-background/90 backdrop-blur">
      <div className="container flex h-16 items-center justify-between gap-4">
        <div className="flex items-center gap-6">
          <Brand subtitle={false} />
          <div className="hidden md:block">
            <AppNav items={items} />
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div className="hidden text-right sm:block">
            <div className="text-sm font-medium leading-tight text-foreground">
              {userName}
            </div>
            <div className="text-[11px] uppercase tracking-wide text-muted-foreground">
              {roleLabel}
            </div>
          </div>
          <SignOutButton />
        </div>
      </div>
      <div className="border-t md:hidden">
        <div className="container py-2">
          <AppNav items={items} />
        </div>
      </div>
    </header>
  );
}
