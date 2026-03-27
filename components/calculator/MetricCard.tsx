"use client";

import { cn } from "@/lib/utils";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Info } from "lucide-react";

interface MetricCardProps {
  label: string;
  value: string;
  subValue?: string;
  variant?: "default" | "positive" | "negative" | "warning" | "accent";
  tooltip?: string;
  large?: boolean;
}

const variantStyles = {
  default: "bg-white border-slate-200",
  positive: "bg-emerald-50 border-emerald-200",
  negative: "bg-red-50 border-red-200",
  warning: "bg-amber-50 border-amber-200",
  accent: "bg-blue-50 border-blue-200",
};

const valueStyles = {
  default: "text-slate-900",
  positive: "text-emerald-700",
  negative: "text-red-600",
  warning: "text-amber-700",
  accent: "text-blue-700",
};

export function MetricCard({
  label,
  value,
  subValue,
  variant = "default",
  tooltip,
  large = false,
}: MetricCardProps) {
  return (
    <div
      className={cn(
        "rounded-xl border p-4",
        variantStyles[variant]
      )}
    >
      <div className="flex items-start justify-between gap-1">
        <p className="text-xs font-medium text-slate-500 leading-snug">{label}</p>
        {tooltip && (
          <Tooltip>
            <TooltipTrigger>
              <Info className="h-3 w-3 text-slate-400 cursor-help flex-shrink-0 mt-0.5" />
            </TooltipTrigger>
            <TooltipContent className="max-w-xs text-xs">{tooltip}</TooltipContent>
          </Tooltip>
        )}
      </div>
      <p
        className={cn(
          "font-bold mt-1 leading-none",
          large ? "text-2xl" : "text-xl",
          valueStyles[variant]
        )}
      >
        {value}
      </p>
      {subValue && (
        <p className="text-xs text-slate-500 mt-1">{subValue}</p>
      )}
    </div>
  );
}
