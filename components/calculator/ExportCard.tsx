"use client";

import { forwardRef } from "react";
import type { CalculatorInputs, CalculatorResults } from "@/lib/calculator";

interface ExportCardProps {
  inputs: CalculatorInputs;
  results: CalculatorResults;
}

const fmt = (n: number) =>
  new Intl.NumberFormat("de-DE", {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: 0,
  }).format(n);

const fmtNum = (n: number, digits = 0) =>
  new Intl.NumberFormat("de-DE", {
    maximumFractionDigits: digits,
    minimumFractionDigits: digits,
  }).format(n);

const REVENUE_COLORS: Record<string, string> = {
  "Fixed Desks": "#3b82f6",
  "Flex Desks": "#8b5cf6",
  "Meeting Rooms": "#14b8a6",
  "Virtual Offices": "#22d3ee",
  Ancillary: "#fbbf24",
};

const COST_COLORS: Record<string, string> = {
  Rent: "#f43f5e",
  Staff: "#f97316",
  Renovation: "#94a3b8",
  Utilities: "#facc15",
  Cleaning: "#a3e635",
  Marketing: "#f472b6",
  Internet: "#38bdf8",
  Insurance: "#a5b4fc",
  Software: "#d8b4fe",
};

interface BreakdownRow {
  label: string;
  value: number;
  color: string;
}

function BreakdownSection({
  title,
  items,
  total,
}: {
  title: string;
  items: BreakdownRow[];
  total: number;
}) {
  const filtered = items.filter((i) => i.value > 0);
  if (total <= 0 || filtered.length === 0) return null;

  return (
    <div
      style={{
        background: "#ffffff",
        border: "1px solid #e2e8f0",
        borderRadius: 16,
        padding: 24,
      }}
    >
      <div
        style={{
          fontSize: 12,
          fontWeight: 600,
          color: "#64748b",
          textTransform: "uppercase",
          letterSpacing: "0.08em",
          marginBottom: 16,
        }}
      >
        {title}
      </div>
      <div
        style={{
          display: "flex",
          width: "100%",
          height: 12,
          borderRadius: 999,
          overflow: "hidden",
          gap: 2,
          marginBottom: 16,
        }}
      >
        {filtered.map((item) => (
          <div
            key={item.label}
            style={{
              background: item.color,
              width: `${(item.value / total) * 100}%`,
              height: "100%",
            }}
          />
        ))}
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        {filtered.map((item) => (
          <div
            key={item.label}
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              fontSize: 13,
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <div
                style={{
                  width: 10,
                  height: 10,
                  borderRadius: 2,
                  background: item.color,
                }}
              />
              <span style={{ color: "#475569" }}>{item.label}</span>
            </div>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 12,
              }}
            >
              <span style={{ color: "#94a3b8", fontSize: 12 }}>
                {((item.value / total) * 100).toFixed(0)}%
              </span>
              <span
                style={{
                  color: "#0f172a",
                  fontWeight: 600,
                  minWidth: 80,
                  textAlign: "right",
                }}
              >
                {fmt(item.value)}
              </span>
            </div>
          </div>
        ))}
      </div>
      <div
        style={{
          marginTop: 14,
          paddingTop: 12,
          borderTop: "1px solid #e2e8f0",
          display: "flex",
          justifyContent: "space-between",
          fontSize: 13,
          fontWeight: 700,
          color: "#0f172a",
        }}
      >
        <span>Total</span>
        <span>{fmt(total)}</span>
      </div>
    </div>
  );
}

function StatTile({
  label,
  value,
  sub,
  accent,
}: {
  label: string;
  value: string;
  sub?: string;
  accent?: "blue" | "emerald" | "red" | "amber" | "slate";
}) {
  const map = {
    blue: { bg: "#eff6ff", border: "#bfdbfe", text: "#1d4ed8" },
    emerald: { bg: "#ecfdf5", border: "#a7f3d0", text: "#047857" },
    red: { bg: "#fef2f2", border: "#fecaca", text: "#b91c1c" },
    amber: { bg: "#fffbeb", border: "#fde68a", text: "#b45309" },
    slate: { bg: "#ffffff", border: "#e2e8f0", text: "#0f172a" },
  };
  const c = map[accent ?? "slate"];
  return (
    <div
      style={{
        background: c.bg,
        border: `1px solid ${c.border}`,
        borderRadius: 16,
        padding: 20,
      }}
    >
      <div
        style={{
          fontSize: 12,
          fontWeight: 500,
          color: "#64748b",
          lineHeight: 1.3,
        }}
      >
        {label}
      </div>
      <div
        style={{
          fontSize: 28,
          fontWeight: 700,
          color: c.text,
          marginTop: 6,
          lineHeight: 1.1,
        }}
      >
        {value}
      </div>
      {sub && (
        <div style={{ fontSize: 12, color: "#64748b", marginTop: 6 }}>
          {sub}
        </div>
      )}
    </div>
  );
}

function ConfigRow({
  label,
  value,
  sub,
}: {
  label: string;
  value: string;
  sub?: string;
}) {
  return (
    <div
      style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "baseline",
        paddingTop: 10,
        paddingBottom: 10,
        borderBottom: "1px solid #f1f5f9",
      }}
    >
      <span style={{ color: "#475569", fontSize: 13 }}>{label}</span>
      <div style={{ textAlign: "right" }}>
        <div style={{ color: "#0f172a", fontWeight: 600, fontSize: 14 }}>
          {value}
        </div>
        {sub && (
          <div style={{ color: "#94a3b8", fontSize: 11, marginTop: 2 }}>
            {sub}
          </div>
        )}
      </div>
    </div>
  );
}

export const ExportCard = forwardRef<HTMLDivElement, ExportCardProps>(
  function ExportCard({ inputs, results }, ref) {
    const { atTarget } = results;
    const ebitda = atTarget.ebitda;
    const isProfit = ebitda >= 0;
    const margin = atTarget.ebitdaMargin;
    const breakEven = results.atBreakEven.occupancy;

    const date = new Date().toLocaleDateString("en-GB", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });

    const totalDesks = inputs.desks.fixedDesks + inputs.desks.flexDesks;

    // Configuration summaries
    const fixedDesksRevenue = inputs.desks.fixedDesks * inputs.desks.fixedDeskPrice;
    const flexDesksMonthlyRevenue =
      inputs.desks.flexDesks * inputs.desks.flexDeskPrice;
    const flexDayPassRevenue =
      inputs.desks.flexDayPassPrice * inputs.desks.flexDayPassesPerMonth;

    const mrMonthly = inputs.meetingRoom.enabled
      ? inputs.meetingRoom.rooms *
        (inputs.meetingRoom.hoursPerMonthPerRoom * inputs.meetingRoom.hourlyRate +
          inputs.meetingRoom.daysPerMonthPerRoom * inputs.meetingRoom.dailyRate)
      : 0;

    const voMonthly =
      inputs.ancillary.virtualOffices * inputs.ancillary.virtualOfficePrice;
    const eventsMonthly =
      inputs.ancillary.eventRentalsPerMonth * inputs.ancillary.eventRentalPrice;

    const revenueItems: BreakdownRow[] = [
      {
        label: "Fixed Desks",
        value: results.revenueBreakdown.fixedDesks,
        color: REVENUE_COLORS["Fixed Desks"],
      },
      {
        label: "Flex Desks",
        value: results.revenueBreakdown.flexDesks,
        color: REVENUE_COLORS["Flex Desks"],
      },
      {
        label: "Meeting Rooms",
        value: results.revenueBreakdown.meetingRooms,
        color: REVENUE_COLORS["Meeting Rooms"],
      },
      {
        label: "Virtual Offices",
        value: results.revenueBreakdown.virtualOffices,
        color: REVENUE_COLORS["Virtual Offices"],
      },
      {
        label: "Ancillary",
        value: results.revenueBreakdown.ancillary,
        color: REVENUE_COLORS["Ancillary"],
      },
    ];

    const costItems: BreakdownRow[] = [
      { label: "Rent", value: results.costBreakdown.rent, color: COST_COLORS["Rent"] },
      {
        label: "Staff",
        value: results.costBreakdown.staff,
        color: COST_COLORS["Staff"],
      },
      {
        label: "Renovation",
        value: results.costBreakdown.renovation,
        color: COST_COLORS["Renovation"],
      },
      {
        label: "Utilities",
        value: results.costBreakdown.utilities,
        color: COST_COLORS["Utilities"],
      },
      {
        label: "Cleaning",
        value: results.costBreakdown.cleaning,
        color: COST_COLORS["Cleaning"],
      },
      {
        label: "Marketing",
        value: results.costBreakdown.marketing,
        color: COST_COLORS["Marketing"],
      },
      {
        label: "Internet",
        value: results.costBreakdown.internet,
        color: COST_COLORS["Internet"],
      },
      {
        label: "Insurance",
        value: results.costBreakdown.insurance,
        color: COST_COLORS["Insurance"],
      },
      {
        label: "Software",
        value: results.costBreakdown.software,
        color: COST_COLORS["Software"],
      },
    ];

    const benchmarks = [
      {
        label: "Break-even occupancy",
        benchmark: "55–70%",
        yours: breakEven === null ? "N/A" : `${breakEven.toFixed(0)}%`,
        good: breakEven !== null && breakEven <= 70,
      },
      {
        label: "EBITDA margin (stable)",
        benchmark: "15–25%",
        yours: `${margin.toFixed(1)}%`,
        good: margin >= 15,
      },
      {
        label: "Revenue vs. rent/m²",
        benchmark: "> 2×",
        yours: `${
          atTarget.rentPerSqm > 0
            ? (atTarget.revenuePerSqm / atTarget.rentPerSqm).toFixed(1)
            : "—"
        }×`,
        good: atTarget.revenuePerSqm > atTarget.rentPerSqm * 2,
      },
      {
        label: "CapEx payback",
        benchmark: "24–48 months",
        yours: results.paybackMonths ? `${results.paybackMonths} mo` : "> 60 mo",
        good: results.paybackMonths !== null && results.paybackMonths <= 48,
      },
    ];

    return (
      <div
        ref={ref}
        style={{
          width: 1200,
          padding: 40,
          background:
            "linear-gradient(135deg, #f8fafc 0%, #eff6ff 50%, #f8fafc 100%)",
          fontFamily:
            '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
          color: "#0f172a",
          boxSizing: "border-box",
        }}
      >
        {/* Header */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            marginBottom: 24,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <div
              style={{
                width: 48,
                height: 48,
                borderRadius: 12,
                background: "#2563eb",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "#ffffff",
                fontSize: 22,
                fontWeight: 700,
              }}
            >
              CC
            </div>
            <div>
              <div
                style={{
                  fontSize: 22,
                  fontWeight: 700,
                  color: "#0f172a",
                  lineHeight: 1.1,
                }}
              >
                Coworking Calculator
              </div>
              <div style={{ fontSize: 13, color: "#64748b", marginTop: 4 }}>
                Profitability snapshot · {date}
              </div>
            </div>
          </div>
          <div
            style={{
              padding: "8px 16px",
              borderRadius: 999,
              fontSize: 13,
              fontWeight: 600,
              background: isProfit ? "#d1fae5" : "#fee2e2",
              color: isProfit ? "#047857" : "#b91c1c",
              border: `1px solid ${isProfit ? "#a7f3d0" : "#fecaca"}`,
            }}
          >
            {isProfit ? "Profitable" : "Not profitable"} ·{" "}
            {inputs.occupancy.targetOccupancy}% occupancy
          </div>
        </div>

        {/* Headline KPIs */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(4, 1fr)",
            gap: 16,
            marginBottom: 20,
          }}
        >
          <StatTile
            label="Monthly Revenue"
            value={fmt(atTarget.totalRevenue)}
            sub={`${fmt(atTarget.totalRevenue * 12)} / year`}
            accent="blue"
          />
          <StatTile
            label="Monthly EBITDA"
            value={fmt(ebitda)}
            sub={`${margin.toFixed(1)}% margin`}
            accent={ebitda < 0 ? "red" : margin >= 15 ? "emerald" : "amber"}
          />
          <StatTile
            label="Break-Even Occupancy"
            value={breakEven === null ? "N/A" : `${breakEven.toFixed(0)}%`}
            sub={
              breakEven === null
                ? "unreachable at 100 %"
                : `vs. ${inputs.occupancy.targetOccupancy}% target`
            }
            accent={
              breakEven === null
                ? "red"
                : breakEven <= 60
                  ? "emerald"
                  : breakEven <= 80
                    ? "amber"
                    : "red"
            }
          />
          <StatTile
            label="CapEx Payback"
            value={
              results.paybackMonths ? `${results.paybackMonths} mo` : "> 60 mo"
            }
            sub={`${fmt(inputs.costs.renovationCost)} investment`}
            accent={
              results.paybackMonths && results.paybackMonths <= 36
                ? "emerald"
                : results.paybackMonths && results.paybackMonths <= 48
                  ? "amber"
                  : "red"
            }
          />
        </div>

        {/* Per-unit metrics strip */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(4, 1fr)",
            gap: 16,
            marginBottom: 20,
            background: "#ffffff",
            border: "1px solid #e2e8f0",
            borderRadius: 16,
            padding: 20,
          }}
        >
          {[
            {
              label: "Total Area",
              value: `${fmtNum(inputs.space.totalSqm)} m²`,
              sub: `${fmtNum(results.sellableSqm)} m² sellable`,
            },
            {
              label: "Total Desks",
              value: `${totalDesks}`,
              sub:
                totalDesks > 0
                  ? `${(inputs.space.totalSqm / totalDesks).toFixed(1)} m² / desk`
                  : "—",
            },
            {
              label: "Revenue / m²",
              value: `${fmt(atTarget.revenuePerSqm)}`,
              sub: `Rent: ${fmt(atTarget.rentPerSqm)}/m²`,
            },
            {
              label: "Revenue / Desk",
              value: fmt(atTarget.revenuePerDesk),
              sub: "per month",
            },
          ].map((m) => (
            <div key={m.label}>
              <div
                style={{
                  fontSize: 11,
                  color: "#64748b",
                  textTransform: "uppercase",
                  letterSpacing: "0.06em",
                  fontWeight: 600,
                }}
              >
                {m.label}
              </div>
              <div
                style={{
                  fontSize: 20,
                  fontWeight: 700,
                  color: "#0f172a",
                  marginTop: 6,
                }}
              >
                {m.value}
              </div>
              <div style={{ fontSize: 12, color: "#94a3b8", marginTop: 2 }}>
                {m.sub}
              </div>
            </div>
          ))}
        </div>

        {/* Two-column layout: Configuration + Breakdowns */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: 16,
            marginBottom: 20,
          }}
        >
          {/* Configuration */}
          <div
            style={{
              background: "#ffffff",
              border: "1px solid #e2e8f0",
              borderRadius: 16,
              padding: 24,
            }}
          >
            <div
              style={{
                fontSize: 12,
                fontWeight: 600,
                color: "#64748b",
                textTransform: "uppercase",
                letterSpacing: "0.08em",
                marginBottom: 12,
              }}
            >
              Configuration
            </div>

            <div style={{ marginBottom: 14 }}>
              <div
                style={{
                  fontSize: 12,
                  fontWeight: 600,
                  color: "#3b82f6",
                  marginBottom: 2,
                }}
              >
                Fixed Desks
              </div>
              <ConfigRow
                label={`${inputs.desks.fixedDesks} desks × ${fmt(inputs.desks.fixedDeskPrice)}/mo`}
                value={`${fmt(fixedDesksRevenue)}/mo`}
                sub="at 100% occupancy"
              />
            </div>

            <div style={{ marginBottom: 14 }}>
              <div
                style={{
                  fontSize: 12,
                  fontWeight: 600,
                  color: "#8b5cf6",
                  marginBottom: 2,
                }}
              >
                Flex Desks
              </div>
              <ConfigRow
                label={`${inputs.desks.flexDesks} desks × ${fmt(inputs.desks.flexDeskPrice)}/mo`}
                value={`${fmt(flexDesksMonthlyRevenue)}/mo`}
                sub="at 100% occupancy"
              />
              <ConfigRow
                label={`${inputs.desks.flexDayPassesPerMonth} day passes × ${fmt(inputs.desks.flexDayPassPrice)}`}
                value={`${fmt(flexDayPassRevenue)}/mo`}
              />
            </div>

            <div style={{ marginBottom: 14 }}>
              <div
                style={{
                  fontSize: 12,
                  fontWeight: 600,
                  color: "#14b8a6",
                  marginBottom: 2,
                }}
              >
                Meeting Rooms
              </div>
              {inputs.meetingRoom.enabled ? (
                <>
                  <ConfigRow
                    label={`${inputs.meetingRoom.rooms} room${inputs.meetingRoom.rooms === 1 ? "" : "s"}`}
                    value={`${fmt(mrMonthly)}/mo`}
                    sub={`${fmt(inputs.meetingRoom.hourlyRate)}/hr · ${fmt(inputs.meetingRoom.dailyRate)}/day`}
                  />
                  <ConfigRow
                    label={`${inputs.meetingRoom.hoursPerMonthPerRoom} h/room + ${inputs.meetingRoom.daysPerMonthPerRoom} d/room per month`}
                    value=""
                  />
                </>
              ) : (
                <div
                  style={{
                    fontSize: 13,
                    color: "#94a3b8",
                    fontStyle: "italic",
                    paddingTop: 8,
                  }}
                >
                  Not enabled
                </div>
              )}
            </div>

            <div>
              <div
                style={{
                  fontSize: 12,
                  fontWeight: 600,
                  color: "#f59e0b",
                  marginBottom: 2,
                }}
              >
                Extras
              </div>
              <ConfigRow
                label={`${inputs.ancillary.virtualOffices} virtual offices × ${fmt(inputs.ancillary.virtualOfficePrice)}`}
                value={`${fmt(voMonthly)}/mo`}
              />
              <ConfigRow
                label={`${inputs.ancillary.eventRentalsPerMonth} events × ${fmt(inputs.ancillary.eventRentalPrice)}`}
                value={`${fmt(eventsMonthly)}/mo`}
              />
              <ConfigRow
                label="Food & Beverage"
                value={`${fmt(inputs.ancillary.foodBeveragePerMemberPerMonth)}/member`}
              />
            </div>
          </div>

          {/* Revenue breakdown */}
          <BreakdownSection
            title="Revenue Breakdown"
            items={revenueItems}
            total={atTarget.totalRevenue}
          />
        </div>

        {/* Cost breakdown full-width */}
        <div style={{ marginBottom: 20 }}>
          <BreakdownSection
            title="Cost Breakdown"
            items={costItems}
            total={atTarget.totalCosts}
          />
        </div>

        {/* Benchmarks */}
        <div
          style={{
            background: "linear-gradient(135deg, #1e293b 0%, #0f172a 100%)",
            borderRadius: 16,
            padding: 24,
            color: "#ffffff",
          }}
        >
          <div
            style={{
              fontSize: 12,
              fontWeight: 600,
              color: "#cbd5e1",
              textTransform: "uppercase",
              letterSpacing: "0.08em",
              marginBottom: 14,
            }}
          >
            Industry Benchmarks
          </div>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(2, 1fr)",
              gap: "10px 32px",
            }}
          >
            {benchmarks.map((b) => (
              <div
                key={b.label}
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  paddingTop: 8,
                  paddingBottom: 8,
                  borderBottom: "1px solid rgba(148, 163, 184, 0.2)",
                }}
              >
                <span style={{ color: "#94a3b8", fontSize: 13 }}>{b.label}</span>
                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  <span style={{ color: "#64748b", fontSize: 12 }}>
                    {b.benchmark}
                  </span>
                  <span
                    style={{
                      color: b.good ? "#34d399" : "#f87171",
                      fontWeight: 700,
                      fontSize: 14,
                      minWidth: 60,
                      textAlign: "right",
                    }}
                  >
                    {b.yours}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Footer */}
        <div
          style={{
            marginTop: 18,
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            fontSize: 11,
            color: "#94a3b8",
          }}
        >
          <span>
            Figures are modelled at {inputs.occupancy.targetOccupancy}% target
            occupancy with a {inputs.occupancy.rampUpMonths}-month ramp.
          </span>
          <span>Generated with Coworking Calculator</span>
        </div>
      </div>
    );
  }
);
