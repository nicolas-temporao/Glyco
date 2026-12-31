import { describe, expect, it } from "vitest";
import type { HealthEvent } from "../types/event";
import type { GlucoseEpisode } from "./insights";
import {
  getEventEpisodeRelation,
  getEventsNearEpisode,
  validateEvent,
} from "./events";

describe("event workflows", () => {
  it("validates required event values and sensible maximums", () => {
    expect(validateEvent("meal", "", 40)).toContain("date and time");
    expect(validateEvent("insulin", "2026-07-18T12:00", 0)).toContain(
      "greater than zero",
    );
    expect(validateEvent("exercise", "2026-07-18T12:00", 1500)).toContain(
      "no more than",
    );
    expect(validateEvent("meal", "2026-07-18T12:00", 40)).toBeNull();
  });

  it("finds events in the episode-specific lookback window", () => {
    const episode: GlucoseEpisode = {
      type: "high",
      start: "2026-07-18T15:00:00Z",
      end: "2026-07-18T16:00:00Z",
      durationMinutes: 60,
      extreme: 12,
    };
    const events: HealthEvent[] = [
      {
        id: "near",
        type: "meal",
        timestamp: "2026-07-18T13:00:00Z",
        carbs: 70,
      },
      { id: "old", type: "meal", timestamp: "2026-07-18T10:00:00Z", carbs: 40 },
    ];
    expect(
      getEventsNearEpisode(episode, events).map((event) => event.id),
    ).toEqual(["near"]);
    expect(getEventEpisodeRelation(events[0], episode)).toBe(
      "120 min before episode",
    );
  });
});
