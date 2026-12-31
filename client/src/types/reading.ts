export type Trend =
  | "doubleUp"
  | "up"
  | "slightUp"
  | "steady"
  | "slightDown"
  | "down"
  | "doubleDown";

export type Reading = {
  timestamp: string;
  value: number;
  trend: Trend;
};
