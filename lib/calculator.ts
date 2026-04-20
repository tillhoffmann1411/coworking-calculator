export interface SpaceInputs {
  totalSqm: number;
  sellableRatio: number; // 0-100%
}

export interface DeskInputs {
  fixedDesks: number;
  fixedDeskPrice: number; // monthly EUR
  flexDesks: number;
  flexDeskPrice: number; // monthly EUR
  flexDayPassPrice: number; // daily EUR
  flexDayPassesPerMonth: number;
}

export interface MeetingRoomInputs {
  enabled: boolean;
  rooms: number;
  hourlyRate: number; // EUR
  dailyRate: number; // EUR
  hoursPerMonthPerRoom: number;
  daysPerMonthPerRoom: number;
}

export interface AncillaryInputs {
  virtualOffices: number;
  virtualOfficePrice: number; // monthly EUR
  eventRentalsPerMonth: number;
  eventRentalPrice: number; // per event EUR
  foodBeveragePerMemberPerMonth: number; // EUR
}

export interface CostInputs {
  // Monthly costs
  rent: number; // monthly EUR
  internet: number; // monthly EUR
  cleaning: number; // monthly EUR
  utilities: number; // monthly EUR
  staff: number; // monthly EUR
  marketing: number; // monthly EUR
  insurance: number; // monthly EUR
  software: number; // monthly EUR
  // One-time
  renovationCost: number; // total EUR
  depreciationYears: number;
}

export interface OccupancyInputs {
  targetOccupancy: number; // 0-100%
  rampUpMonths: number; // months to reach target
}

export interface CalculatorInputs {
  space: SpaceInputs;
  desks: DeskInputs;
  meetingRoom: MeetingRoomInputs;
  ancillary: AncillaryInputs;
  costs: CostInputs;
  occupancy: OccupancyInputs;
}

export interface MonthlyResults {
  // Revenue
  fixedDeskRevenue: number;
  flexDeskRevenue: number;
  meetingRoomRevenue: number;
  virtualOfficeRevenue: number;
  ancillaryRevenue: number;
  totalRevenue: number;

  // Costs
  totalFixedCosts: number;
  renovationMonthly: number;
  totalCosts: number;

  // Profitability
  ebitda: number;
  ebitdaMargin: number; // %

  // Per unit metrics
  revenuePerSqm: number;
  rentPerSqm: number;
  revenuePerDesk: number;
}

export interface CalculatorResults {
  atTarget: MonthlyResults;
  // `occupancy` is null when break-even is not reachable even at 100 %
  // occupancy, i.e. costs exceed the revenue ceiling.
  atBreakEven: { occupancy: number | null };
  paybackMonths: number | null;
  totalDesks: number;
  sellableSqm: number;
  costBreakdown: {
    rent: number;
    internet: number;
    cleaning: number;
    utilities: number;
    staff: number;
    marketing: number;
    insurance: number;
    software: number;
    renovation: number;
  };
  revenueBreakdown: {
    fixedDesks: number;
    flexDesks: number;
    meetingRooms: number;
    virtualOffices: number;
    ancillary: number;
  };
  rampUpCurve: Array<{ month: number; occupancy: number; revenue: number; ebitda: number }>;
}

function calculateMonthly(inputs: CalculatorInputs, occupancyRate: number): MonthlyResults {
  const { desks, meetingRoom, ancillary, costs, space } = inputs;
  const occ = occupancyRate / 100;

  // Revenue
  const fixedDeskRevenue = desks.fixedDesks * desks.fixedDeskPrice * occ;
  const flexDeskRevenue =
    desks.flexDesks * desks.flexDeskPrice * occ +
    desks.flexDayPassesPerMonth * desks.flexDayPassPrice;

  let meetingRoomRevenue = 0;
  if (meetingRoom.enabled) {
    meetingRoomRevenue =
      meetingRoom.rooms *
      (meetingRoom.hoursPerMonthPerRoom * meetingRoom.hourlyRate +
        meetingRoom.daysPerMonthPerRoom * meetingRoom.dailyRate);
  }

  const virtualOfficeRevenue = ancillary.virtualOffices * ancillary.virtualOfficePrice;
  const totalMembers = (desks.fixedDesks + desks.flexDesks) * occ;
  const ancillaryRevenue =
    ancillary.eventRentalsPerMonth * ancillary.eventRentalPrice +
    totalMembers * ancillary.foodBeveragePerMemberPerMonth;

  const totalRevenue =
    fixedDeskRevenue +
    flexDeskRevenue +
    meetingRoomRevenue +
    virtualOfficeRevenue +
    ancillaryRevenue;

  // Costs
  const renovationMonthly = costs.renovationCost / (costs.depreciationYears * 12);
  const totalFixedCosts =
    costs.rent +
    costs.internet +
    costs.cleaning +
    costs.utilities +
    costs.staff +
    costs.marketing +
    costs.insurance +
    costs.software;
  const totalCosts = totalFixedCosts + renovationMonthly;

  const ebitda = totalRevenue - totalCosts;
  const ebitdaMargin = totalRevenue > 0 ? (ebitda / totalRevenue) * 100 : 0;
  const sellableSqm = space.totalSqm * (space.sellableRatio / 100);
  const totalDesks = desks.fixedDesks + desks.flexDesks;

  return {
    fixedDeskRevenue,
    flexDeskRevenue,
    meetingRoomRevenue,
    virtualOfficeRevenue,
    ancillaryRevenue,
    totalRevenue,
    totalFixedCosts,
    renovationMonthly,
    totalCosts,
    ebitda,
    ebitdaMargin,
    revenuePerSqm: space.totalSqm > 0 ? totalRevenue / space.totalSqm : 0,
    rentPerSqm: space.totalSqm > 0 ? costs.rent / space.totalSqm : 0,
    revenuePerDesk: totalDesks > 0 ? totalRevenue / totalDesks : 0,
  };
}

export function calculate(inputs: CalculatorInputs): CalculatorResults {
  const atTarget = calculateMonthly(inputs, inputs.occupancy.targetOccupancy);
  const totalDesks = inputs.desks.fixedDesks + inputs.desks.flexDesks;
  const sellableSqm = inputs.space.totalSqm * (inputs.space.sellableRatio / 100);

  // Find break-even occupancy by sweeping from 0 %. If even at 100 %
  // occupancy the business can't cover its costs, break-even is unreachable
  // and we return null so the UI can communicate that clearly instead of
  // misleading the user with "100 %".
  let breakEvenOccupancy: number | null = null;
  for (let occ = 0; occ <= 100; occ += 0.5) {
    const result = calculateMonthly(inputs, occ);
    if (result.ebitda >= 0) {
      breakEvenOccupancy = occ;
      break;
    }
  }

  // Payback period: months from ramp-up start until cumulative CapEx recovered
  let cumulativeEbitda = 0;
  let paybackMonths: number | null = null;
  const rampUpCurve: CalculatorResults["rampUpCurve"] = [];

  for (let month = 1; month <= 60; month++) {
    const rampProgress = Math.min(month / inputs.occupancy.rampUpMonths, 1);
    // S-curve ramp
    const occupancy = inputs.occupancy.targetOccupancy * (1 - Math.exp(-3 * rampProgress));
    const monthResult = calculateMonthly(inputs, occupancy);
    cumulativeEbitda += monthResult.ebitda;

    rampUpCurve.push({
      month,
      occupancy,
      revenue: monthResult.totalRevenue,
      ebitda: monthResult.ebitda,
    });

    if (paybackMonths === null && cumulativeEbitda >= inputs.costs.renovationCost) {
      paybackMonths = month;
    }
  }

  return {
    atTarget,
    atBreakEven: { occupancy: breakEvenOccupancy },
    paybackMonths,
    totalDesks,
    sellableSqm,
    costBreakdown: {
      rent: inputs.costs.rent,
      internet: inputs.costs.internet,
      cleaning: inputs.costs.cleaning,
      utilities: inputs.costs.utilities,
      staff: inputs.costs.staff,
      marketing: inputs.costs.marketing,
      insurance: inputs.costs.insurance,
      software: inputs.costs.software,
      renovation: atTarget.renovationMonthly,
    },
    revenueBreakdown: {
      fixedDesks: atTarget.fixedDeskRevenue,
      flexDesks: atTarget.flexDeskRevenue,
      meetingRooms: atTarget.meetingRoomRevenue,
      virtualOffices: atTarget.virtualOfficeRevenue,
      ancillary: atTarget.ancillaryRevenue,
    },
    rampUpCurve,
  };
}

export const defaultInputs: CalculatorInputs = {
  space: {
    totalSqm: 500,
    sellableRatio: 65,
  },
  desks: {
    fixedDesks: 30,
    fixedDeskPrice: 450,
    flexDesks: 20,
    flexDeskPrice: 250,
    flexDayPassPrice: 30,
    flexDayPassesPerMonth: 40,
  },
  meetingRoom: {
    enabled: true,
    rooms: 2,
    hourlyRate: 35,
    dailyRate: 180,
    hoursPerMonthPerRoom: 40,
    daysPerMonthPerRoom: 4,
  },
  ancillary: {
    virtualOffices: 10,
    virtualOfficePrice: 60,
    eventRentalsPerMonth: 2,
    eventRentalPrice: 500,
    foodBeveragePerMemberPerMonth: 15,
  },
  costs: {
    rent: 8000,
    internet: 500,
    cleaning: 1500,
    utilities: 1200,
    staff: 6000,
    marketing: 1000,
    insurance: 300,
    software: 400,
    renovationCost: 150000,
    depreciationYears: 7,
  },
  occupancy: {
    targetOccupancy: 80,
    rampUpMonths: 12,
  },
};
