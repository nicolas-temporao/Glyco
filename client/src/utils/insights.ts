import type { HealthEvent } from "../types/event";
import type { Reading } from "../types/reading";
import type { GlucoseUnit } from "../types/preferences";
import { mmolToMg } from "./glucose";

export type GlucoseEpisode = {
  type: "low" | "high";
  start: string;
  end: string;
  durationMinutes: number;
  extreme: number;
};

export function getStandardDeviation(readings: Reading[]): number {
  if (readings.length === 0) return 0;
  const average =
    readings.reduce((sum, item) => sum + item.value, 0) / readings.length;
  const variance =
    readings.reduce((sum, item) => sum + Math.pow(item.value - average, 2), 0) /
    readings.length;
  return Math.round(Math.sqrt(variance) * 10) / 10;
}

export function getEpisodes(
  readings: Reading[],
  low: number,
  high: number,
): GlucoseEpisode[] {
  const episodes: GlucoseEpisode[] = [];
  let current: { type: "low" | "high"; readings: Reading[] } | null = null;

  for (const reading of readings) {
    const type =
      reading.value < low ? "low" : reading.value > high ? "high" : null;
    if (!type) {
      if (current) episodes.push(toEpisode(current));
      current = null;
    } else {
      const active = current as {
        type: "low" | "high";
        readings: Reading[];
      } | null;
      // A gap in the five-minute series is not evidence of a continuous excursion.
      const previous = active?.readings.at(-1);
      const gap = previous
        ? Date.parse(reading.timestamp) - Date.parse(previous.timestamp)
        : 0;
      if (active && active.type === type && gap > 0 && gap <= 5 * 60_000) {
        active.readings.push(reading);
      } else {
        if (active) episodes.push(toEpisode(active));
        current = { type, readings: [reading] };
      }
    }
  }
  if (current) episodes.push(toEpisode(current));
  return episodes;
}

function toEpisode(group: {
  type: "low" | "high";
  readings: Reading[];
}): GlucoseEpisode {
  const first = group.readings[0];
  const last = group.readings[group.readings.length - 1];
  const durationMinutes = Math.max(
    5,
    Math.round(
      (new Date(last.timestamp).getTime() -
        new Date(first.timestamp).getTime()) /
        60000,
    ) + 5,
  );
  return {
    type: group.type,
    start: first.timestamp,
    end: last.timestamp,
    durationMinutes,
    extreme:
      group.type === "high"
        ? Math.max(...group.readings.map((item) => item.value))
        : Math.min(...group.readings.map((item) => item.value)),
  };
}

export function getEventObservation(
  event: HealthEvent,
  readings: Reading[],
  unit: GlucoseUnit = "mmol/L",
): string | null {
  const eventTime = new Date(event.timestamp).getTime();
  const windowMinutes =
    event.type === "meal"
      ? 90
      : event.type === "exercise"
        ? 150
        : event.insulinType === "long"
          ? 240
          : 150;
  const before = readings
    .filter((item) => new Date(item.timestamp).getTime() <= eventTime)
    .at(-1);
  const after = readings.find((item) => {
    const offset = new Date(item.timestamp).getTime() - eventTime;
    return (
      offset >= (windowMinutes - 5) * 60000 &&
      offset <= (windowMinutes + 5) * 60000
    );
  });
  if (
    !before ||
    !after ||
    eventTime - Date.parse(before.timestamp) > 5 * 60_000
  )
    return null;
  const delta = Math.round((after.value - before.value) * 10) / 10;
  const direction = delta > 0 ? "rose" : delta < 0 ? "fell" : "was unchanged";
  const displayedDelta =
    unit === "mg/dL"
      ? String(Math.round(mmolToMg(Math.abs(delta))))
      : Math.abs(delta).toFixed(1);
  return `Glucose ${direction}${delta === 0 ? "" : ` ${displayedDelta} ${unit}`} over the ${windowMinutes} minutes following this event.`;
}
