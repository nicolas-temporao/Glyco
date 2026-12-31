export type DemoScenario =
  | "stable"
  | "meal-spike"
  | "exercise"
  | "overnight-low"
  | "variable";

export const demoScenarios: Array<{
  id: DemoScenario;
  label: string;
  description: string;
}> = [
  {
    id: "stable",
    label: "Stable day",
    description: "Mostly in-range readings with gentle movement.",
  },
  {
    id: "meal-spike",
    label: "Post-meal spike",
    description: "A sharp rise following a carbohydrate-heavy meal.",
  },
  {
    id: "exercise",
    label: "Exercise response",
    description: "A gradual glucose reduction following activity.",
  },
  {
    id: "overnight-low",
    label: "Overnight low",
    description: "A low-glucose episode during overnight hours.",
  },
  {
    id: "variable",
    label: "High variability",
    description: "Frequent swings that reduce daily stability.",
  },
];

import type { HealthEvent } from "./event";
import type { Reading } from "./reading";

export type SimulationResponse = {
  scenario: DemoScenario;
  seed: number;
  narrative: string;
  readings: Reading[];
  events: HealthEvent[];
};
