import { cn } from "@/lib/classnames";

type EmptyStateProps = {
  title: string;
  children: string;
  tone?: "default" | "error";
};

export function EmptyState({ title, children, tone = "default" }: EmptyStateProps) {
  return (
    <div className={cn("empty", tone === "error" && "error")}>
      <strong>{title}</strong>
      <p>{children}</p>
    </div>
  );
}
