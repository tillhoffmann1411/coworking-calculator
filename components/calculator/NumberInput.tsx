"use client";

import { useRef, useState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Info } from "lucide-react";

interface NumberInputProps {
  label: string;
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  prefix?: string;
  suffix?: string;
  tooltip?: string;
}

export function NumberInput({
  label,
  value,
  onChange,
  min = 0,
  max,
  step = 1,
  prefix,
  suffix,
  tooltip,
}: NumberInputProps) {
  // Keep a local string draft so the user can freely clear the field and
  // retype. We propagate valid numbers to the parent as the user types (so
  // downstream KPIs stay live) and only clamp / fall back on blur.
  //
  // To detect externally-driven prop changes (localStorage hydration, Reset,
  // linked inputs) we compare the current `value` against the last one we
  // reconciled to. This "derived state" pattern runs during render, avoiding
  // the extra render cycle and timing issues of a useEffect-based sync.
  const [draft, setDraft] = useState<string>(String(value));
  const [lastSyncedValue, setLastSyncedValue] = useState<number>(value);
  const focused = useRef(false);

  if (value !== lastSyncedValue) {
    setLastSyncedValue(value);
    if (!focused.current) {
      setDraft(String(value));
    }
  }

  return (
    <div className="space-y-1.5">
      <div className="flex items-center gap-1.5">
        <Label className="text-sm font-medium text-slate-700">{label}</Label>
        {tooltip && (
          <Tooltip>
            <TooltipTrigger>
              <Info className="h-3.5 w-3.5 text-slate-400 cursor-help" />
            </TooltipTrigger>
            <TooltipContent className="max-w-xs text-xs">{tooltip}</TooltipContent>
          </Tooltip>
        )}
      </div>
      <div className="relative flex items-center">
        {prefix && (
          <span className="absolute left-3 text-sm text-slate-500 pointer-events-none">
            {prefix}
          </span>
        )}
        <Input
          type="number"
          inputMode="decimal"
          value={draft}
          min={min}
          max={max}
          step={step}
          onFocus={() => {
            focused.current = true;
          }}
          onChange={(e) => {
            const raw = e.target.value;
            setDraft(raw);
            // Propagate a valid number immediately so downstream calculations
            // stay live. Empty / mid-edit strings (e.g. "", "-", ".") wait
            // until blur to avoid interrupting the user.
            const parsed = parseFloat(raw);
            if (!isNaN(parsed) && raw.trim() !== "") {
              onChange(parsed);
            }
          }}
          onBlur={(e) => {
            focused.current = false;
            const raw = e.target.value;
            const parsed = parseFloat(raw);
            if (isNaN(parsed) || raw.trim() === "") {
              const fallback = typeof min === "number" ? min : 0;
              setDraft(String(fallback));
              onChange(fallback);
              return;
            }
            let clamped = parsed;
            if (typeof min === "number" && clamped < min) clamped = min;
            if (typeof max === "number" && clamped > max) clamped = max;
            setDraft(String(clamped));
            if (clamped !== parsed) onChange(clamped);
          }}
          className={`bg-white border-slate-200 text-slate-900 h-9 ${prefix ? "pl-7" : ""} ${suffix ? "pr-10" : ""}`}
        />
        {suffix && (
          <span className="absolute right-3 text-sm text-slate-500 pointer-events-none">
            {suffix}
          </span>
        )}
      </div>
    </div>
  );
}
