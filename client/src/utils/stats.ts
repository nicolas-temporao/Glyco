import type { Reading } from "../types/reading";

export function getAverage(readings: Reading[]): number {
  if (readings.length === 0) return 0;

  const total = readings.reduce((sum, reading) => sum + reading.value, 0);
  return Math.round((total / readings.length) * 10) / 10;
}

export function getLowest(readings: Reading[]): number {
  if (readings.length === 0) return 0;
  return Math.min(...readings.map((reading) => reading.value));
}

export function getHighest(readings: Reading[]): number {
  if (readings.length === 0) return 0;
  return Math.max(...readings.map((reading) => reading.value));
}

export function getTimeInRangePercent(
  readings: Reading[],
  lowThreshold: number,
  highThreshold: number,
): number {
  if (readings.length === 0) return 0;

  const inRangeCount = readings.filter(
    (reading) =>
      reading.value >= lowThreshold && reading.value <= highThreshold,
  ).length;

  return Math.round((inRangeCount / readings.length) * 100);
}
