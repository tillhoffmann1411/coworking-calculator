"use client";

import dynamic from "next/dynamic";

export const CoworkingCalculatorClient = dynamic(
  () =>
    import("./CoworkingCalculator").then((m) => m.CoworkingCalculator),
  { ssr: false }
);
