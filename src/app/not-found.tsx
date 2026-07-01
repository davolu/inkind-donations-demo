import Link from "next/link";
import { Brand } from "@/components/brand";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-6 bg-secondary/20 px-4 text-center">
      <Brand />
      <div>
        <h1 className="text-3xl font-semibold text-foreground">Page not found</h1>
        <p className="mt-2 text-muted-foreground">
          That page doesn&apos;t exist or you don&apos;t have access to it.
        </p>
      </div>
      <Link
        href="/"
        className="rounded-md bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground hover:opacity-90"
      >
        Back to home
      </Link>
    </div>
  );
}
