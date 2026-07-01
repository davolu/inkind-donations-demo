"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import { Brand } from "@/components/brand";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const DEMO = [
  { label: "Donor", sub: "Maya Chen", email: "donor@kindwell.org", password: "donor2026" },
  { label: "Nonprofit", sub: "Hearthside Food Bank", email: "partner@kindwell.org", password: "partner2026" },
  { label: "Admin", sub: "Operations", email: "admin@kindwell.org", password: "admin2026" },
];

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(e: React.FormEvent, creds?: { email: string; password: string }) {
    e.preventDefault();
    setError("");
    setLoading(true);
    const res = await signIn("credentials", {
      email: creds?.email ?? email,
      password: creds?.password ?? password,
      redirect: false,
    });
    if (res?.error) {
      setLoading(false);
      setError("Invalid email or password.");
      toast.error("Invalid email or password.");
      return;
    }
    toast.success("Signed in");
    router.push("/");
    router.refresh();
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-b from-secondary/40 to-background px-4 py-12">
      <div className="w-full max-w-md">
        <Link href="/" className="mb-8 flex justify-center">
          <Brand />
        </Link>

        <div className="rounded-xl border bg-card p-7 shadow-sm">
          <h1 className="text-xl font-semibold text-card-foreground">Sign in</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Access your Kindwell portal.
          </p>

          <form onSubmit={(e) => submit(e)} className="mt-6 space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                autoComplete="username"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@organization.org"
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
            {error && <p className="text-sm text-destructive">{error}</p>}
            <Button type="submit" className="w-full" disabled={loading}>
              {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Sign in
            </Button>
          </form>
        </div>

        <div className="mt-5 rounded-xl border bg-card p-5 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            Quick demo logins
          </p>
          <div className="mt-3 grid gap-2">
            {DEMO.map((d) => (
              <button
                key={d.email}
                onClick={(e) => submit(e, d)}
                disabled={loading}
                className="flex items-center justify-between rounded-md border bg-secondary/30 px-3 py-2 text-left text-sm transition-colors hover:bg-secondary disabled:opacity-60"
              >
                <span>
                  <span className="font-medium text-foreground">{d.label}</span>{" "}
                  <span className="text-muted-foreground">· {d.sub}</span>
                </span>
                <span className="font-mono text-xs text-muted-foreground">{d.email}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
