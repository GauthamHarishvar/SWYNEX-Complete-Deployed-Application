import React from "react";

interface StatCardProps {
  label: string;
  value: number | string;
  accent?: "navy" | "blue" | "amber" | "emerald";
  helperText?: string;
}

const ACCENT_STYLES = {
  navy: "border-t-navy-700",
  blue: "border-t-brand-600",
  amber: "border-t-amber-500",
  emerald: "border-t-emerald-600",
};

export const StatCard: React.FC<StatCardProps> = ({
  label,
  value,
  accent = "blue",
  helperText,
}) => {
  return (
    <div
      className={`rounded-xl border border-slate-200 border-t-4 bg-white p-5 shadow-sm ${ACCENT_STYLES[accent]}`}
    >
      <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
        {label}
      </p>
      <p className="mt-2 text-3xl font-bold text-navy-900">{value}</p>
      {helperText && <p className="mt-1 text-xs text-slate-500">{helperText}</p>}
    </div>
  );
};
