import { describe, expect, it } from "vitest";
import type { Reading } from "../types/reading";
import {
  getEpisodes,
  getEventObservation,
  getStandardDeviation,
} from "./insights";

const reading = (minute: number, value: number): Reading => ({
  timestamp: new Date(Date.UTC(2026, 6, 17, 12, minute)).toISOString(),
  value,
  trend: "steady",
});

describe("daily insights", () => {
  it("does not count missing samples toward the duration of an episode", () => {
    const episodes = getEpisodes(
      [reading(0, 11), reading(5, 12), reading(35, 11)],
      4,
      10,
    );
    expect(episodes.map((item) => item.durationMinutes)).toEqual([10, 5]);
  });
  it("skips an event comparison when the baseline is stale", () => {
    const event = {
      id: "meal",
      type: "meal" as const,
      timestamp: reading(20, 6).timestamp,
    };
    expect(
      getEventObservation(event, [reading(0, 6), reading(110, 9)]),
    ).toBeNull();
  });
  it("groups consecutive out-of-range readings into episodes", () => {
    const episodes = getEpisodes(
      [
        reading(0, 6),
        reading(5, 10.5),
        reading(10, 11),
        reading(15, 7),
        reading(20, 3.5),
      ],
      4,
      10,
    );
    expect(episodes).toHaveLength(2);
    expect(episodes[0]).toMatchObject({
      type: "high",
      durationMinutes: 10,
      extreme: 11,
    });
    expect(episodes[1]).toMatchObject({
      type: "low",
      durationMinutes: 5,
      extreme: 3.5,
    });
  });

  it("calculates population standard deviation", () => {
    expect(
      getStandardDeviation([reading(0, 4), reading(5, 6), reading(10, 8)]),
    ).toBe(1.6);
  });

  it("describes the 90-minute response following an event", () => {
    const readings = [reading(0, 5), reading(30, 6), newReadingAt(13, 30, 7.2)];
    const text = getEventObservation(
      {
        id: "meal",
        type: "meal",
        timestamp: reading(0, 5).timestamp,
        carbs: 40,
      },
      readings,
    );
    expect(text).toContain("rose 2.2 mmol/L");
    expect(text).toContain("90 minutes");
  });
});

function newReadingAt(hour: number, minute: number, value: number): Reading {
  return {
    timestamp: new Date(Date.UTC(2026, 6, 17, hour, minute)).toISOString(),
    value,
    trend: "up",
  };
}
