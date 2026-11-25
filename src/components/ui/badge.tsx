import * as React from "react";

import { cn } from "@/lib/utils";

function Badge({
  className,
  variant = "default",
  ...props
}: React.ComponentProps<"span"> & {
  variant?: "default" | "success" | "muted" | "gold";
}) {
  return (
    <span
      data-slot="badge"
      className={cn(
        "inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium whitespace-nowrap",
        variant === "default" &&
          "border-primary/20 bg-primary/10 text-primary",
        variant === "success" &&
          "border-secondary/25 bg-secondary/10 text-secondary",
        variant === "gold" &&
          "border-accent/40 bg-accent/15 text-[#7a5a06]",
        variant === "muted" && "border-border bg-muted text-muted-foreground",
        className,
      )}
      {...props}
    />
  );
}

export { Badge };
