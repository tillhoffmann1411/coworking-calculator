"use client";

import { useMemo } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Slider } from "@/components/ui/slider";
import {
  Building2,
  Armchair,
  DoorOpen,
  Coffee,
  Wallet,
  TrendingUp,
  PieChart,
  BarChart3,
  Info,
  CheckCircle2,
  XCircle,
  AlertCircle,
  RotateCcw,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { NumberInput } from "./NumberInput";
import { SectionCard } from "./SectionCard";
import { MetricCard } from "./MetricCard";
import { BreakdownBar } from "./BreakdownBar";
import { RampUpChart } from "./RampUpChart";
import { ShareButton } from "./ShareButton";
import { usePersistedInputs } from "./usePersistedInputs";
import { calculate } from "@/lib/calculator";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

const fmt = (n: number) =>
  new Intl.NumberFormat("de-DE", {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: 0,
  }).format(n);

const fmtShort = (n: number) => {
  if (Math.abs(n) >= 1000) return `€${(n / 1000).toFixed(1)}k`;
  return `€${Math.round(n)}`;
};

export function CoworkingCalculator() {
  const { inputs, setInputs, resetInputs } = usePersistedInputs();

  const results = useMemo(() => calculate(inputs), [inputs]);

  const handleReset = () => {
    if (
      typeof window !== "undefined" &&
      !window.confirm("Reset all inputs to their default values?")
    ) {
      return;
    }
    resetInputs();
  };

  const setSpace = (key: keyof typeof inputs.space, value: number) =>
    setInputs((p) => ({ ...p, space: { ...p.space, [key]: value } }));

  const setDesks = (key: keyof typeof inputs.desks, value: number) =>
    setInputs((p) => ({ ...p, desks: { ...p.desks, [key]: value } }));

  const setMeetingRoom = (
    key: keyof typeof inputs.meetingRoom,
    value: number | boolean
  ) =>
    setInputs((p) => ({
      ...p,
      meetingRoom: { ...p.meetingRoom, [key]: value },
    }));

  const setAncillary = (key: keyof typeof inputs.ancillary, value: number) =>
    setInputs((p) => ({ ...p, ancillary: { ...p.ancillary, [key]: value } }));

  const setCosts = (key: keyof typeof inputs.costs, value: number) =>
    setInputs((p) => ({ ...p, costs: { ...p.costs, [key]: value } }));

  const setOccupancy = (key: keyof typeof inputs.occupancy, value: number) =>
    setInputs((p) => ({ ...p, occupancy: { ...p.occupancy, [key]: value } }));

  const ebitda = results.atTarget.ebitda;
  const isProfit = ebitda >= 0;
  const margin = results.atTarget.ebitdaMargin;

  const ebitdaVariant =
    ebitda >= 0
      ? margin >= 15
        ? "positive"
        : "warning"
      : "negative";

  const breakEven = results.atBreakEven.occupancy;
  const breakEvenVariant =
    breakEven === null
      ? "negative"
      : breakEven <= 60
        ? "positive"
        : breakEven <= 80
          ? "warning"
          : "negative";

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-slate-50">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-10 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-600 rounded-xl">
              <Building2 className="h-5 w-5 text-white" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-slate-900 leading-none">
                Coworking Calculator
              </h1>
              <p className="text-xs text-slate-500 mt-0.5">
                Profitability analysis for coworking spaces
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 sm:gap-3">
            {isProfit ? (
              <Badge className="bg-emerald-100 text-emerald-700 border-emerald-200 gap-1.5 hidden sm:inline-flex">
                <CheckCircle2 className="h-3.5 w-3.5" />
                Profitable
              </Badge>
            ) : (
              <Badge className="bg-red-100 text-red-600 border-red-200 gap-1.5 hidden sm:inline-flex">
                <XCircle className="h-3.5 w-3.5" />
                Not profitable
              </Badge>
            )}
            <Button
              variant="ghost"
              size="sm"
              onClick={handleReset}
              aria-label="Reset inputs to defaults"
              title="Reset to defaults"
            >
              <RotateCcw className="h-4 w-4" />
              <span className="hidden md:inline">Reset</span>
            </Button>
            <ShareButton inputs={inputs} results={results} />
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_380px] gap-6">
          {/* Left: Inputs */}
          <div className="space-y-4">
            <Tabs defaultValue="space" className="w-full">
              <TabsList className="bg-white border border-slate-200 shadow-sm p-1 !h-auto gap-1 w-full justify-start overflow-x-auto no-scrollbar flex-nowrap">
                <TabsTrigger
                  value="space"
                  className="data-[state=active]:bg-blue-600 data-[state=active]:text-white text-slate-600 text-xs gap-1.5 px-3 py-2 flex-shrink-0 flex-none"
                >
                  <Building2 className="h-3.5 w-3.5" />
                  Space
                </TabsTrigger>
                <TabsTrigger
                  value="desks"
                  className="data-[state=active]:bg-blue-600 data-[state=active]:text-white text-slate-600 text-xs gap-1.5 px-3 py-2 flex-shrink-0 flex-none"
                >
                  <Armchair className="h-3.5 w-3.5" />
                  Desks
                </TabsTrigger>
                <TabsTrigger
                  value="meeting"
                  className="data-[state=active]:bg-blue-600 data-[state=active]:text-white text-slate-600 text-xs gap-1.5 px-3 py-2 flex-shrink-0 flex-none"
                >
                  <DoorOpen className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Meeting Rooms</span>
                  <span className="sm:hidden">Meetings</span>
                </TabsTrigger>
                <TabsTrigger
                  value="ancillary"
                  className="data-[state=active]:bg-blue-600 data-[state=active]:text-white text-slate-600 text-xs gap-1.5 px-3 py-2 flex-shrink-0 flex-none"
                >
                  <Coffee className="h-3.5 w-3.5" />
                  Extras
                </TabsTrigger>
                <TabsTrigger
                  value="costs"
                  className="data-[state=active]:bg-blue-600 data-[state=active]:text-white text-slate-600 text-xs gap-1.5 px-3 py-2 flex-shrink-0 flex-none"
                >
                  <Wallet className="h-3.5 w-3.5" />
                  Costs
                </TabsTrigger>
              </TabsList>

              {/* Space Tab */}
              <TabsContent value="space" className="mt-4 space-y-4">
                <SectionCard
                  title="Space Configuration"
                  icon={Building2}
                  iconColor="text-blue-600"
                >
                  <NumberInput
                    label="Total Area"
                    value={inputs.space.totalSqm}
                    onChange={(v) => setSpace("totalSqm", v)}
                    suffix="m²"
                    min={50}
                    max={10000}
                    tooltip="Total leased square meters including common areas, toilets, and corridors."
                  />
                  <NumberInput
                    label="Sellable Ratio"
                    value={inputs.space.sellableRatio}
                    onChange={(v) => setSpace("sellableRatio", v)}
                    suffix="%"
                    min={40}
                    max={85}
                    tooltip="Percentage of total area that generates revenue. Typically 60-70% — the rest is reception, kitchen, toilets, circulation."
                  />
                </SectionCard>

                <SectionCard
                  title="Occupancy & Ramp-Up"
                  icon={TrendingUp}
                  iconColor="text-violet-600"
                >
                  <div className="col-span-2 space-y-2">
                    <div className="flex items-center justify-between">
                      <Label className="text-sm font-medium text-slate-700">
                        Target Occupancy
                      </Label>
                      <span className="text-sm font-bold text-slate-900">
                        {inputs.occupancy.targetOccupancy}%
                      </span>
                    </div>
                    <Slider
                      value={inputs.occupancy.targetOccupancy}
                      onValueChange={(v) => setOccupancy("targetOccupancy", v as number)}
                      min={10}
                      max={100}
                      step={5}
                      className="py-1"
                    />
                    <div className="flex justify-between text-xs text-slate-400">
                      <span>10%</span>
                      <span className="text-amber-500">60% break-even zone</span>
                      <span>100%</span>
                    </div>
                  </div>
                  <NumberInput
                    label="Ramp-Up Period"
                    value={inputs.occupancy.rampUpMonths}
                    onChange={(v) => setOccupancy("rampUpMonths", v)}
                    suffix="months"
                    min={3}
                    max={36}
                    tooltip="Months to reach target occupancy. Typical: 9-18 months. Results are shown at target occupancy."
                  />
                  <div className="col-span-1" />
                </SectionCard>

                {/* Space summary */}
                <div className="grid grid-cols-3 gap-3">
                  <div className="bg-white rounded-xl border border-slate-200 p-3 text-center">
                    <p className="text-xs text-slate-500">Sellable Area</p>
                    <p className="text-lg font-bold text-slate-900">
                      {Math.round(results.sellableSqm)} m²
                    </p>
                  </div>
                  <div className="bg-white rounded-xl border border-slate-200 p-3 text-center">
                    <p className="text-xs text-slate-500">Total Desks</p>
                    <p className="text-lg font-bold text-slate-900">
                      {results.totalDesks}
                    </p>
                  </div>
                  <div className="bg-white rounded-xl border border-slate-200 p-3 text-center">
                    <p className="text-xs text-slate-500">m² per Desk</p>
                    <p className="text-lg font-bold text-slate-900">
                      {results.totalDesks > 0
                        ? (inputs.space.totalSqm / results.totalDesks).toFixed(1)
                        : "—"}
                    </p>
                  </div>
                </div>
              </TabsContent>

              {/* Desks Tab */}
              <TabsContent value="desks" className="mt-4 space-y-4">
                <SectionCard
                  title="Fixed / Dedicated Desks"
                  icon={Armchair}
                  iconColor="text-blue-600"
                >
                  <NumberInput
                    label="Number of Desks"
                    value={inputs.desks.fixedDesks}
                    onChange={(v) => setDesks("fixedDesks", v)}
                    min={0}
                    tooltip="Assigned desks with a monthly membership. Members always have the same seat."
                  />
                  <NumberInput
                    label="Monthly Price"
                    value={inputs.desks.fixedDeskPrice}
                    onChange={(v) => setDesks("fixedDeskPrice", v)}
                    prefix="€"
                    min={0}
                    tooltip="Typical range: €300–€600/month in Germany depending on city and amenities."
                  />
                </SectionCard>

                <SectionCard
                  title="Flexible / Hot Desks"
                  icon={Armchair}
                  iconColor="text-violet-600"
                >
                  <NumberInput
                    label="Number of Desks"
                    value={inputs.desks.flexDesks}
                    onChange={(v) => setDesks("flexDesks", v)}
                    min={0}
                    tooltip="Non-assigned desks shared between members. First-come-first-served."
                  />
                  <NumberInput
                    label="Monthly Price"
                    value={inputs.desks.flexDeskPrice}
                    onChange={(v) => setDesks("flexDeskPrice", v)}
                    prefix="€"
                    min={0}
                    tooltip="Typical range: €150–€350/month."
                  />
                  <NumberInput
                    label="Day Pass Price"
                    value={inputs.desks.flexDayPassPrice}
                    onChange={(v) => setDesks("flexDayPassPrice", v)}
                    prefix="€"
                    min={0}
                    tooltip="Walk-in rate. Typical: €20–€45/day."
                  />
                  <NumberInput
                    label="Day Passes / Month"
                    value={inputs.desks.flexDayPassesPerMonth}
                    onChange={(v) => setDesks("flexDayPassesPerMonth", v)}
                    min={0}
                    tooltip="Expected number of day passes sold per month."
                  />
                </SectionCard>
              </TabsContent>

              {/* Meeting Rooms Tab */}
              <TabsContent value="meeting" className="mt-4 space-y-4">
                <div className="bg-white rounded-xl border border-slate-200 p-5">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h3 className="font-semibold text-slate-800">
                        Meeting Room Rental
                      </h3>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Rentable to members and external clients
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Label className="text-sm text-slate-600">Enabled</Label>
                      <Switch
                        checked={inputs.meetingRoom.enabled}
                        onCheckedChange={(v) => setMeetingRoom("enabled", v)}
                      />
                    </div>
                  </div>
                  {inputs.meetingRoom.enabled && (
                    <div className="grid grid-cols-2 gap-x-4 gap-y-3">
                      <NumberInput
                        label="Number of Rooms"
                        value={inputs.meetingRoom.rooms}
                        onChange={(v) => setMeetingRoom("rooms", v)}
                        min={1}
                      />
                      <div />
                      <NumberInput
                        label="Hourly Rate"
                        value={inputs.meetingRoom.hourlyRate}
                        onChange={(v) => setMeetingRoom("hourlyRate", v)}
                        prefix="€"
                        min={0}
                        tooltip="Typical: €20–€80/hour depending on room size and city."
                      />
                      <NumberInput
                        label="Hours/Room/Month"
                        value={inputs.meetingRoom.hoursPerMonthPerRoom}
                        onChange={(v) =>
                          setMeetingRoom("hoursPerMonthPerRoom", v)
                        }
                        min={0}
                        tooltip="Expected billable hours per room per month. Typical: 20–60h."
                      />
                      <NumberInput
                        label="Daily Rate"
                        value={inputs.meetingRoom.dailyRate}
                        onChange={(v) => setMeetingRoom("dailyRate", v)}
                        prefix="€"
                        min={0}
                        tooltip="Full-day rate. Typical: €150–€400/day."
                      />
                      <NumberInput
                        label="Days/Room/Month"
                        value={inputs.meetingRoom.daysPerMonthPerRoom}
                        onChange={(v) =>
                          setMeetingRoom("daysPerMonthPerRoom", v)
                        }
                        min={0}
                        tooltip="Expected full-day bookings per room per month."
                      />
                    </div>
                  )}
                </div>

                {inputs.meetingRoom.enabled && (
                  <div className="bg-blue-50 rounded-xl border border-blue-200 p-4 flex items-start gap-2">
                    <Info className="h-4 w-4 text-blue-500 mt-0.5 flex-shrink-0" />
                    <div className="text-xs text-blue-700">
                      <p className="font-medium">Industry benchmark</p>
                      <p className="mt-0.5">
                        Meeting rooms typically contribute 8–15% of total revenue
                        in well-run coworking spaces. External rentals can
                        significantly boost utilization on weekends.
                      </p>
                    </div>
                  </div>
                )}
              </TabsContent>

              {/* Ancillary Tab */}
              <TabsContent value="ancillary" className="mt-4 space-y-4">
                <SectionCard
                  title="Virtual Offices"
                  icon={Building2}
                  iconColor="text-teal-600"
                >
                  <NumberInput
                    label="Number"
                    value={inputs.ancillary.virtualOffices}
                    onChange={(v) => setAncillary("virtualOffices", v)}
                    min={0}
                    tooltip="Address + mail handling memberships, no physical desk."
                  />
                  <NumberInput
                    label="Monthly Price"
                    value={inputs.ancillary.virtualOfficePrice}
                    onChange={(v) => setAncillary("virtualOfficePrice", v)}
                    prefix="€"
                    min={0}
                    tooltip="Typical: €30–€120/month. Very high margin product."
                  />
                </SectionCard>

                <SectionCard
                  title="Events & Food/Beverage"
                  icon={Coffee}
                  iconColor="text-amber-600"
                >
                  <NumberInput
                    label="Events / Month"
                    value={inputs.ancillary.eventRentalsPerMonth}
                    onChange={(v) => setAncillary("eventRentalsPerMonth", v)}
                    min={0}
                    tooltip="Evening or weekend event rentals to external organizers."
                  />
                  <NumberInput
                    label="Revenue / Event"
                    value={inputs.ancillary.eventRentalPrice}
                    onChange={(v) => setAncillary("eventRentalPrice", v)}
                    prefix="€"
                    min={0}
                  />
                  <NumberInput
                    label="F&B per Member"
                    value={inputs.ancillary.foodBeveragePerMemberPerMonth}
                    onChange={(v) =>
                      setAncillary("foodBeveragePerMemberPerMonth", v)
                    }
                    prefix="€"
                    suffix="/mo"
                    min={0}
                    tooltip="Average monthly spend on coffee, snacks, and beverages per active member. Typical: €10–€25."
                  />
                  <div />
                </SectionCard>
              </TabsContent>

              {/* Costs Tab */}
              <TabsContent value="costs" className="mt-4 space-y-4">
                <SectionCard
                  title="Monthly Fixed Costs"
                  icon={Wallet}
                  iconColor="text-rose-600"
                >
                  <NumberInput
                    label="Rent"
                    value={inputs.costs.rent}
                    onChange={(v) => setCosts("rent", v)}
                    prefix="€"
                    min={0}
                    tooltip="Monthly lease payment. Target: no more than 35–50% of revenue at stabilised occupancy."
                  />
                  <NumberInput
                    label="Staff"
                    value={inputs.costs.staff}
                    onChange={(v) => setCosts("staff", v)}
                    prefix="€"
                    min={0}
                    tooltip="All personnel costs including community managers, ops staff. Typical: 1 manager per 50–80 members."
                  />
                  <NumberInput
                    label="Internet"
                    value={inputs.costs.internet}
                    onChange={(v) => setCosts("internet", v)}
                    prefix="€"
                    min={0}
                    tooltip="Business fiber + redundancy. A key selling point — invest in quality."
                  />
                  <NumberInput
                    label="Cleaning"
                    value={inputs.costs.cleaning}
                    onChange={(v) => setCosts("cleaning", v)}
                    prefix="€"
                    min={0}
                    tooltip="Professional cleaning service. Frequency depends on occupancy."
                  />
                  <NumberInput
                    label="Utilities"
                    value={inputs.costs.utilities}
                    onChange={(v) => setCosts("utilities", v)}
                    prefix="€"
                    min={0}
                    tooltip="Electricity, heating, water. Typical: €8–€20/desk/month."
                  />
                  <NumberInput
                    label="Marketing"
                    value={inputs.costs.marketing}
                    onChange={(v) => setCosts("marketing", v)}
                    prefix="€"
                    min={0}
                    tooltip="Ongoing member acquisition and retention. 5–10% of target revenue is typical."
                  />
                  <NumberInput
                    label="Insurance"
                    value={inputs.costs.insurance}
                    onChange={(v) => setCosts("insurance", v)}
                    prefix="€"
                    min={0}
                    tooltip="Liability, contents, business interruption coverage."
                  />
                  <NumberInput
                    label="Software & Admin"
                    value={inputs.costs.software}
                    onChange={(v) => setCosts("software", v)}
                    prefix="€"
                    min={0}
                    tooltip="Booking platform, access control, accounting, CRM tools. E.g. Nexudus, OfficeRnD."
                  />
                </SectionCard>

                <SectionCard
                  title="One-Time Investment"
                  icon={BarChart3}
                  iconColor="text-slate-600"
                >
                  <NumberInput
                    label="Renovation & Fit-Out"
                    value={inputs.costs.renovationCost}
                    onChange={(v) => setCosts("renovationCost", v)}
                    prefix="€"
                    min={0}
                    tooltip="Total capital expenditure: construction, furniture, AV/IT. Typical: €800–€2,200/m²."
                  />
                  <NumberInput
                    label="Depreciation Period"
                    value={inputs.costs.depreciationYears}
                    onChange={(v) => setCosts("depreciationYears", v)}
                    suffix="years"
                    min={3}
                    max={15}
                    tooltip="How many years to spread the renovation cost. Typical: 5–7 years."
                  />
                </SectionCard>
              </TabsContent>
            </Tabs>
          </div>

          {/* Right: Results */}
          <div className="space-y-4">
            {/* Main KPIs */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5">
              <h2 className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-4">
                Results at {inputs.occupancy.targetOccupancy}% Occupancy
              </h2>

              <div className="grid grid-cols-2 gap-3 mb-4">
                <MetricCard
                  label="Monthly Revenue"
                  value={fmt(results.atTarget.totalRevenue)}
                  variant="accent"
                  large
                />
                <MetricCard
                  label="Monthly EBITDA"
                  value={fmt(ebitda)}
                  subValue={`${margin.toFixed(1)}% margin`}
                  variant={ebitdaVariant}
                  tooltip="Earnings Before Interest, Taxes, Depreciation & Amortisation — revenue minus all operating costs, before financing charges. The standard measure of operational profitability."
                  large
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <MetricCard
                  label="Break-Even Occupancy"
                  value={breakEven === null ? "N/A" : `${breakEven.toFixed(0)}%`}
                  variant={breakEvenVariant}
                  tooltip="The occupancy rate at which revenue equals all monthly costs. Shown as N/A when costs exceed revenue even at 100 % occupancy."
                />
                <MetricCard
                  label="CapEx Payback"
                  value={
                    results.paybackMonths
                      ? `${results.paybackMonths} mo`
                      : "> 60 mo"
                  }
                  variant={
                    results.paybackMonths && results.paybackMonths <= 36
                      ? "positive"
                      : results.paybackMonths && results.paybackMonths <= 48
                        ? "warning"
                        : "negative"
                  }
                  tooltip="Months until cumulative EBITDA recovers the renovation investment."
                />
                <MetricCard
                  label="Revenue / m²"
                  value={`${fmt(results.atTarget.revenuePerSqm)}/m²`}
                  subValue={`Rent: ${fmt(results.atTarget.rentPerSqm)}/m²`}
                  variant={
                    results.atTarget.revenuePerSqm >
                    results.atTarget.rentPerSqm * 2
                      ? "positive"
                      : results.atTarget.revenuePerSqm >
                          results.atTarget.rentPerSqm
                        ? "warning"
                        : "negative"
                  }
                  tooltip="Revenue per sqm should ideally be 2x rent per sqm to leave room for other costs."
                />
                <MetricCard
                  label="Revenue / Desk"
                  value={fmt(results.atTarget.revenuePerDesk)}
                  subValue="per month"
                  tooltip="Target: €400–€700 for open desks. Higher with good ancillary revenue."
                />
              </div>
            </div>

            {/* Guidance badge */}
            {!isProfit && (
              <div className="bg-red-50 border border-red-200 rounded-xl p-3 flex items-start gap-2">
                <XCircle className="h-4 w-4 text-red-500 mt-0.5 flex-shrink-0" />
                <p className="text-xs text-red-700">
                  {breakEven === null ? (
                    <>
                      Not profitable at any occupancy level — costs exceed
                      revenue even at 100 % occupancy. Reduce costs or
                      increase pricing to reach break-even.
                    </>
                  ) : (
                    <>
                      Not profitable at {inputs.occupancy.targetOccupancy}%
                      occupancy. You need{" "}
                      <strong>{breakEven.toFixed(0)}% occupancy</strong> to
                      break even. Consider reducing costs or increasing
                      prices.
                    </>
                  )}
                </p>
              </div>
            )}
            {isProfit && margin < 15 && (
              <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 flex items-start gap-2">
                <AlertCircle className="h-4 w-4 text-amber-500 mt-0.5 flex-shrink-0" />
                <p className="text-xs text-amber-700">
                  Marginally profitable ({margin.toFixed(1)}% EBITDA margin).
                  Industry benchmark is 15–25%. Consider reducing costs.
                </p>
              </div>
            )}
            {isProfit && margin >= 15 && (
              <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-3 flex items-start gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-500 mt-0.5 flex-shrink-0" />
                <p className="text-xs text-emerald-700">
                  Healthy EBITDA margin of {margin.toFixed(1)}%. Well above the
                  industry benchmark of 15–25%.
                </p>
              </div>
            )}

            {/* Revenue breakdown */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5">
              <h2 className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-4 flex items-center gap-2">
                <PieChart className="h-4 w-4" />
                Revenue Breakdown
              </h2>
              <BreakdownBar
                items={[
                  {
                    label: "Fixed Desks",
                    value: results.revenueBreakdown.fixedDesks,
                    color: "bg-blue-500",
                  },
                  {
                    label: "Flex Desks",
                    value: results.revenueBreakdown.flexDesks,
                    color: "bg-violet-500",
                  },
                  {
                    label: "Meeting Rooms",
                    value: results.revenueBreakdown.meetingRooms,
                    color: "bg-teal-500",
                  },
                  {
                    label: "Virtual Offices",
                    value: results.revenueBreakdown.virtualOffices,
                    color: "bg-cyan-400",
                  },
                  {
                    label: "Ancillary",
                    value: results.revenueBreakdown.ancillary,
                    color: "bg-amber-400",
                  },
                ]}
                total={results.atTarget.totalRevenue}
                formatValue={fmt}
              />
            </div>

            {/* Cost breakdown */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5">
              <h2 className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-4 flex items-center gap-2">
                <Wallet className="h-4 w-4" />
                Cost Breakdown
              </h2>
              <BreakdownBar
                items={[
                  {
                    label: "Rent",
                    value: results.costBreakdown.rent,
                    color: "bg-rose-500",
                  },
                  {
                    label: "Staff",
                    value: results.costBreakdown.staff,
                    color: "bg-orange-500",
                  },
                  {
                    label: "Renovation",
                    value: results.costBreakdown.renovation,
                    color: "bg-slate-400",
                  },
                  {
                    label: "Utilities",
                    value: results.costBreakdown.utilities,
                    color: "bg-yellow-400",
                  },
                  {
                    label: "Cleaning",
                    value: results.costBreakdown.cleaning,
                    color: "bg-lime-400",
                  },
                  {
                    label: "Marketing",
                    value: results.costBreakdown.marketing,
                    color: "bg-pink-400",
                  },
                  {
                    label: "Internet",
                    value: results.costBreakdown.internet,
                    color: "bg-sky-400",
                  },
                  {
                    label: "Insurance",
                    value: results.costBreakdown.insurance,
                    color: "bg-indigo-300",
                  },
                  {
                    label: "Software",
                    value: results.costBreakdown.software,
                    color: "bg-purple-300",
                  },
                ]}
                total={results.atTarget.totalCosts}
                formatValue={fmt}
              />
              <Separator className="my-3" />
              <div className="flex justify-between items-center">
                <span className="text-sm font-semibold text-slate-700">
                  Total Monthly Costs
                </span>
                <span className="text-sm font-bold text-slate-900">
                  {fmt(results.atTarget.totalCosts)}
                </span>
              </div>
            </div>

            {/* Ramp-up chart */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5">
              <h2 className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-4 flex items-center gap-2">
                <TrendingUp className="h-4 w-4" />
                24-Month Ramp-Up
              </h2>
              <RampUpChart data={results.rampUpCurve} formatEur={fmtShort} />
            </div>

            {/* Benchmarks */}
            <div className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-2xl p-5 text-white">
              <h2 className="text-sm font-semibold text-slate-300 uppercase tracking-wider mb-3">
                Industry Benchmarks
              </h2>
              <div className="space-y-2 text-xs">
                {[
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
                    yours: `${results.atTarget.rentPerSqm > 0 ? (results.atTarget.revenuePerSqm / results.atTarget.rentPerSqm).toFixed(1) : "—"}×`,
                    good:
                      results.atTarget.revenuePerSqm >
                      results.atTarget.rentPerSqm * 2,
                  },
                  {
                    label: "CapEx payback",
                    benchmark: "24–48 months",
                    yours: results.paybackMonths
                      ? `${results.paybackMonths} mo`
                      : "> 60 mo",
                    good:
                      results.paybackMonths !== null &&
                      results.paybackMonths <= 48,
                  },
                ].map((row) => (
                  <div
                    key={row.label}
                    className="flex items-center justify-between py-1.5 border-b border-slate-700/50 last:border-0"
                  >
                    <span className="text-slate-400">{row.label}</span>
                    <div className="flex items-center gap-2">
                      <span className="text-slate-500">{row.benchmark}</span>
                      <span
                        className={`font-semibold ${row.good ? "text-emerald-400" : "text-red-400"}`}
                      >
                        {row.yours}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
