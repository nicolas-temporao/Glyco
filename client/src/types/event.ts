export type HealthEventType = "meal" | "insulin" | "exercise";

export type HealthEvent = {
  id: string;

  type: HealthEventType;

  timestamp: string;

  note?: string;

  // Meal
  carbs?: number;

  // Insulin
  insulinUnits?: number;
  insulinType?: "rapid" | "long";

  // Exercise
  durationMinutes?: number;
  intensity?: "low" | "medium" | "high";
};
