import { HeartHandshake } from "lucide-react";
import { BRAND } from "@/data/seed-data";
import { cn } from "@/lib/utils";

export function Brand({
  className,
  subtitle = true,
}: {
  className?: string;
  subtitle?: boolean;
}) {
  return (
    <div className={cn("flex items-center gap-2.5", className)}>
      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-primary-foreground">
        <HeartHandshake className="h-5 w-5" />
      </span>
      <div className="leading-tight">
        <div className="text-[17px] font-bold tracking-tight text-foreground">
          {BRAND.short}
        </div>
        {subtitle && (
          <div className="text-[10.5px] uppercase tracking-[0.14em] text-muted-foreground">
            In-Kind Giving
          </div>
        )}
      </div>
    </div>
  );
}
