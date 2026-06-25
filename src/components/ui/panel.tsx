import type { HTMLAttributes } from "react";
import { cn } from "@/lib/classnames";

type PanelProps = HTMLAttributes<HTMLDivElement> & {
  padded?: boolean;
};

export function Panel({ padded = true, className, ...props }: PanelProps) {
  return <div className={cn("panel", padded && "panel-pad", className)} {...props} />;
}
