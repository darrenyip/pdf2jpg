type ProgressProps = {
  value: number;
  label: string;
};

export function Progress({ value, label }: ProgressProps) {
  const safeValue = Math.min(100, Math.max(0, value));

  return (
    <>
      <div
        className="progress"
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={safeValue}
      >
        <div className="bar" style={{ width: `${safeValue}%` }} />
      </div>
      <span className="mono" aria-hidden="true">
        {safeValue}%
      </span>
    </>
  );
}
