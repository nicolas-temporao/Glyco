import type { Trend } from "../types/reading";
import type { GlucoseUnit } from "../types/preferences";

export type GlucoseStatus = "Low" | "In Range" | "High";
export const SENSOR_MIN = 2;
export const SENSOR_MAX = 22;

export function mmolToMg(value: number): number {
  return value * 18.0182;
}
export function mgToMmol(value: number): number {
  return value / 18.0182;
}

export function formatGlucoseValue(
  value: number,
  unit: GlucoseUnit = "mmol/L",
): string {
  if (value < SENSOR_MIN) return "LOW";
  if (value > SENSOR_MAX) return "HIGH";
  return unit === "mg/dL"
    ? String(Math.round(mmolToMg(value)))
    : value.toFixed(1);
}

export function formatThreshold(value: number, unit: GlucoseUnit): string {
  return unit === "mg/dL"
    ? String(Math.round(mmolToMg(value)))
    : value.toFixed(1);
}

export function formatReadingTime(timestamp: string): string {
  return new Intl.DateTimeFormat(undefined, {
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(timestamp));
}

export function formatReadingDateTime(timestamp: string): string {
  return new Intl.DateTimeFormat(undefined, {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(timestamp));
}

export function getGlucoseStatus(
  value: number,
  lowThreshold: number,
  highThreshold: number,
): GlucoseStatus {
  if (value < lowThreshold) return "Low";
  if (value > highThreshold) return "High";
  return "In Range";
}

export function getStatusColor(status: GlucoseStatus): string {
  if (status === "Low") return "#dc2626";
  if (status === "High") return "#eac90c";
  return "#16a34a";
}

export function getTrendDisplay(trend: Trend): {
  symbol: string;
  label: string;
} {
  switch (trend) {
    case "doubleUp":
      return { symbol: "⇈", label: "Double Up" };
    case "up":
      return { symbol: "↑", label: "Up" };
    case "slightUp":
      return { symbol: "↗", label: "Slight Up" };
    case "steady":
      return { symbol: "→", label: "Steady" };
    case "slightDown":
      return { symbol: "↘", label: "Slight Down" };
    case "down":
      return { symbol: "↓", label: "Down" };
    case "doubleDown":
      return { symbol: "⇊", label: "Double Down" };
    default:
      return { symbol: "→", label: "Steady" };
  }
}
