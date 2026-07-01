import Link from "next/link";
import { redirect } from "next/navigation";
import {
  Gift,
  HeartHandshake,
  PackageCheck,
  BarChart3,
  ShieldCheck,
  ArrowRight,
} from "lucide-react";
import { Brand } from "@/components/brand";
import { getSessionUser, homeForRole } from "@/lib/session";
import { BRAND } from "@/data/seed-data";

export default async function Home() {
  const user = await getSessionUser();
  if (user) redirect(homeForRole(user.role));

  const features = [
    {
      icon: Gift,
      title: "Give goods or services",
      body: "Donors browse each nonprofit's wishlist and pledge valued items or pro-bono services — not just cash.",
    },
    {
      icon: PackageCheck,
      title: "Automated procurement",
      body: "Goods donations auto-generate a purchase order to a supplier, then advance through the fulfilment lifecycle.",
    },
    {
      icon: HeartHandshake,
      title: "Receive & acknowledge",
      body: "Nonprofits manage needs, confirm what arrives, and send a thank-you the donor sees instantly.",
    },
    {
      icon: BarChart3,
      title: "Measurable impact",
      body: "Every item maps to an impact metric — meals, families, students — rolled up on the donor dashboard.",
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-secondary/40 to-background">
      <header className="border-b bg-background/80 backdrop-blur">
        <div className="container flex h-16 items-center justify-between">
          <Brand />
          <Link
            href="/login"
            className="inline-flex items-center gap-1.5 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90"
          >
            Sign in <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </header>

      <main className="container py-16">
        <div className="mx-auto max-w-3xl text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-secondary px-3 py-1 text-xs font-medium text-secondary-foreground">
            <ShieldCheck className="h-3.5 w-3.5" /> Role-based in-kind donations platform
          </span>
          <h1 className="mt-5 text-balance text-4xl font-bold tracking-tight text-foreground sm:text-5xl">
            {BRAND.tagline}
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-balance text-lg text-muted-foreground">
            {BRAND.blurb} Donors pledge goods and services, the platform procures
            and tracks fulfilment, and nonprofits confirm receipt and say thank-you —
            with impact measured at every step.
          </p>
          <div className="mt-8 flex items-center justify-center gap-3">
            <Link
              href="/login"
              className="inline-flex items-center gap-1.5 rounded-md bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90"
            >
              Open the demo <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>

        <div className="mx-auto mt-16 grid max-w-5xl gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {features.map((f) => (
            <div key={f.title} className="rounded-xl border bg-card p-5 shadow-sm">
              <f.icon className="h-6 w-6 text-accent" />
              <h3 className="mt-3 font-semibold text-card-foreground">{f.title}</h3>
              <p className="mt-1.5 text-sm text-muted-foreground">{f.body}</p>
            </div>
          ))}
        </div>

        <div className="mx-auto mt-14 max-w-2xl rounded-xl border bg-card p-6 shadow-sm">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
            Demo logins
          </h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            <DemoCred role="Donor" sub="Gives & tracks impact" email="donor@kindwell.org" pass="donor2026" />
            <DemoCred role="Nonprofit" sub="Receives & acknowledges" email="partner@kindwell.org" pass="partner2026" />
            <DemoCred role="Admin" sub="Back-office & POs" email="admin@kindwell.org" pass="admin2026" />
          </div>
          <p className="mt-4 text-xs text-muted-foreground">
            Each role routes to its own portal. Donors give and track; nonprofits
            manage needs, confirm receipt, and acknowledge; admin oversees
            donations, purchase orders, and reporting.
          </p>
        </div>
      </main>

      <footer className="border-t py-8 text-center text-sm text-muted-foreground">
        {BRAND.name} — demo prototype.
      </footer>
    </div>
  );
}

function DemoCred({ role, sub, email, pass }: { role: string; sub: string; email: string; pass: string }) {
  return (
    <div className="rounded-md border bg-secondary/40 p-3 text-left">
      <div className="text-sm font-semibold text-foreground">{role}</div>
      <div className="text-xs text-muted-foreground">{sub}</div>
      <div className="mt-2 break-all font-mono text-[11px] text-foreground">{email}</div>
      <div className="font-mono text-[11px] text-muted-foreground">{pass}</div>
    </div>
  );
}
