import React from "react";

interface HeaderProps {
  title: string;
  onMenuToggle: () => void;
}

export const Header: React.FC<HeaderProps> = ({ title, onMenuToggle }) => {
  const todayLabel = new Date().toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
  });

  return (
    <header className="flex h-16 items-center justify-between border-b border-slate-200 bg-white px-4 sm:px-6 lg:px-8">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onMenuToggle}
          className="rounded-lg border border-slate-200 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50 lg:hidden"
          aria-label="Open navigation menu"
        >
          Menu
        </button>
        <h2 className="text-base font-semibold text-navy-900 sm:text-lg">{title}</h2>
      </div>

      <div className="flex items-center gap-4">
        <span className="hidden text-sm text-slate-500 sm:inline">{todayLabel}</span>
        <div className="flex items-center gap-2.5 rounded-full border border-slate-200 bg-slate-50 py-1 pl-1.5 pr-3">
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-navy-700 text-xs font-semibold text-white">
            CF
          </span>
          <span className="text-xs font-medium text-slate-700">Campus User</span>
        </div>
      </div>
    </header>
  );
};
