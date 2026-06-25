import { cn } from "@/lib/classnames";

export type StatusKind = "ready" | "running" | "done" | "error";

type StatusPillProps = {
  status: StatusKind;
  children: string;
};

export function StatusPill({ status, children }: StatusPillProps) {
  return <span className={cn("status", status)}>{children}</span>;
}
