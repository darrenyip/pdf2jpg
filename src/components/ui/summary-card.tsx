import type { ReactNode } from "react";

type SummaryCardProps = {
  label: string;
  value: ReactNode;
};

export function SummaryCard({ label, value }: SummaryCardProps) {
  return (
    <div className="summary-card">
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}
