import type { HealthEvent, HealthEventType } from "../types/event";
import type { GlucoseEpisode } from "./insights";

export function getEventPrimaryValue(event: HealthEvent): number {
  if (event.type === "meal") return event.carbs ?? 0;
  if (event.type === "insulin") return event.insulinUnits ?? 0;
  return event.durationMinutes ?? 0;
}

export function getEventUnit(type: HealthEventType): string {
  if (type === "meal") return "g carbohydrates";
  if (type === "insulin") return "units";
  return "minutes";
}

export function getEventFieldLabel(type: HealthEventType): string {
  if (type === "meal") return "Carbohydrates (g)";
  if (type === "insulin") return "Insulin units";
  return "Duration (minutes)";
}

export function validateEvent(
  type: HealthEventType,
  timestamp: string,
  value: number,
): string | null {
  if (!timestamp || !Number.isFinite(new Date(timestamp).getTime()))
    return "Choose a valid date and time.";
  if (!Number.isFinite(value) || value <= 0)
    return `Enter ${getEventUnit(type)} greater than zero.`;
  const maximum = type === "meal" ? 500 : type === "insulin" ? 100 : 1440;
  if (value > maximum)
    return `Enter no more than ${maximum} ${getEventUnit(type)}.`;
  return null;
}

export function getEventsNearEpisode(
  episode: GlucoseEpisode,
  events: HealthEvent[],
): HealthEvent[] {
  const start = new Date(episode.start).getTime();
  const end = new Date(episode.end).getTime();
  const lookback =
    episode.type === "high" ? 3 * 60 * 60 * 1000 : 4 * 60 * 60 * 1000;
  return events
    .filter((event) => {
      const time = new Date(event.timestamp).getTime();
      return time >= start - lookback && time <= end;
    })
    .sort(
      (a, b) =>
        new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime(),
    );
}

export function getEventEpisodeRelation(
  event: HealthEvent,
  episode: GlucoseEpisode,
): string {
  const eventTime = new Date(event.timestamp).getTime();
  const start = new Date(episode.start).getTime();
  const end = new Date(episode.end).getTime();
  if (eventTime >= start && eventTime <= end) return "during episode";
  const minutes = Math.max(1, Math.round((start - eventTime) / 60000));
  return `${minutes} min before episode`;
}
