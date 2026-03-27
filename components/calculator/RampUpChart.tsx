"use client";

import { Info } from "lucide-react";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

const W = 400;
const H = 120;

interface DataPoint {
  month: number;
  occupancy: number;
  revenue: number;
  ebitda: number;
}

interface RampUpChartProps {
  data: DataPoint[];
  formatEur: (v: number) => string;
}

export function RampUpChart({ data, formatEur }: RampUpChartProps) {
  const months = data.slice(0, 24);
  const maxRevenue = Math.max(...months.map((d) => d.revenue));
  const minEbitda = Math.min(...months.map((d) => d.ebitda));
  const maxEbitda = Math.max(...months.map((d) => d.ebitda));

  const yMin = Math.min(minEbitda, 0);
  const yMax = Math.max(maxRevenue, 1);
  const totalRange = yMax - yMin;

  const toX = (i: number) => (i / (months.length - 1)) * W;
  const toY = (value: number) => H - ((value - yMin) / totalRange) * H;

  const zeroY = toY(0);

  const revenuePoints = months.map((d, i) => `${toX(i)},${toY(d.revenue)}`).join(" ");
  const ebitdaPoints = months.map((d, i) => `${toX(i)},${toY(d.ebitda)}`).join(" ");

  const breakEvenMonth = months.findIndex((d) => d.ebitda >= 0);

  return (
    <div className="space-y-3">
      <div className="relative w-full" style={{ aspectRatio: `${W} / ${H}` }}>
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="w-full h-full overflow-visible"
          preserveAspectRatio="none"
        >
          {/* Zero line */}
          {minEbitda < 0 && (
            <line
              x1={0} y1={zeroY} x2={W} y2={zeroY}
              stroke="#e2e8f0" strokeWidth="1.5" strokeDasharray="6,4"
              vectorEffect="non-scaling-stroke"
            />
          )}

          {/* Revenue line */}
          <polyline
            points={revenuePoints}
            fill="none"
            stroke="#3b82f6"
            strokeWidth="2"
            vectorEffect="non-scaling-stroke"
          />

          {/* EBITDA line */}
          <polyline
            points={ebitdaPoints}
            fill="none"
            stroke={maxEbitda >= 0 ? "#10b981" : "#ef4444"}
            strokeWidth="2"
            vectorEffect="non-scaling-stroke"
          />

          {/* Break-even vertical marker */}
          {breakEvenMonth > 0 && (
            <line
              x1={toX(breakEvenMonth)} y1={0}
              x2={toX(breakEvenMonth)} y2={H}
              stroke="#f59e0b" strokeWidth="1.5" strokeDasharray="5,4"
              vectorEffect="non-scaling-stroke"
            />
          )}
        </svg>
      </div>

      {/* X-axis labels */}
      <div className="flex justify-between text-xs text-slate-400">
        {[1, 6, 12, 18, 24].map((m) => (
          <span key={m}>Mo {m}</span>
        ))}
      </div>

      {/* Legend */}
      <div className="flex flex-wrap gap-4 text-xs">
        <div className="flex items-center gap-1.5">
          <div className="w-5 h-0.5 bg-blue-500 rounded" />
          <span className="text-slate-600">Revenue</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-5 h-0.5 bg-emerald-500 rounded" />
          <span className="text-slate-600">EBITDA</span>
          <Tooltip>
            <TooltipTrigger>
              <Info className="h-3 w-3 text-slate-400 cursor-help" />
            </TooltipTrigger>
            <TooltipContent className="max-w-xs text-xs">
              Earnings Before Interest, Taxes, Depreciation & Amortisation — revenue minus all operating costs, before financing charges.
            </TooltipContent>
          </Tooltip>
        </div>
        {breakEvenMonth > 0 && (
          <div className="flex items-center gap-1.5">
            <div className="w-5 h-0.5 bg-amber-400 rounded" />
            <span className="text-slate-600">Break-even (Mo {breakEvenMonth})</span>
          </div>
        )}
      </div>

      {/* Month highlights */}
      <div className="grid grid-cols-3 gap-2 pt-1">
        {[6, 12, 24].map((m) => {
          const d = months[m - 1];
          if (!d) return null;
          return (
            <div key={m} className="text-center p-2 bg-slate-50 rounded-lg">
              <p className="text-xs text-slate-500">Month {m}</p>
              <p className="text-sm font-semibold text-slate-800">
                {Math.round(d.occupancy)}%
              </p>
              <p className={`text-xs font-medium ${d.ebitda >= 0 ? "text-emerald-600" : "text-red-500"}`}>
                {formatEur(d.ebitda)}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
