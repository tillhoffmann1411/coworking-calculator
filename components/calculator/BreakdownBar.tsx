"use client";

interface BreakdownItem {
  label: string;
  value: number;
  color: string;
}

interface BreakdownBarProps {
  items: BreakdownItem[];
  total: number;
  formatValue: (v: number) => string;
}

export function BreakdownBar({ items, total, formatValue }: BreakdownBarProps) {
  if (total <= 0) return null;

  return (
    <div className="space-y-3">
      <div className="h-3 rounded-full overflow-hidden flex gap-0.5">
        {items
          .filter((i) => i.value > 0)
          .map((item) => (
            <div
              key={item.label}
              className={`${item.color} transition-all duration-500`}
              style={{ width: `${(item.value / total) * 100}%` }}
              title={`${item.label}: ${formatValue(item.value)}`}
            />
          ))}
      </div>
      <div className="space-y-1.5">
        {items
          .filter((i) => i.value > 0)
          .map((item) => (
            <div key={item.label} className="flex items-center justify-between text-xs">
              <div className="flex items-center gap-2">
                <div className={`w-2.5 h-2.5 rounded-sm ${item.color}`} />
                <span className="text-slate-600">{item.label}</span>
              </div>
              <div className="flex items-center gap-2 text-right">
                <span className="text-slate-500">{((item.value / total) * 100).toFixed(0)}%</span>
                <span className="font-medium text-slate-800 w-20 text-right">
                  {formatValue(item.value)}
                </span>
              </div>
            </div>
          ))}
      </div>
    </div>
  );
}
