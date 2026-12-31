import { describe, expect, it } from "vitest";
import type { Reading } from "../types/reading";
import {
  getAverage,
  getHighest,
  getLowest,
  getTimeInRangePercent,
} from "./stats";

const readings: Reading[] = [
  { timestamp: "2026-07-17T12:00:00.000Z", value: 3.9, trend: "steady" },
  { timestamp: "2026-07-17T12:05:00.000Z", value: 4, trend: "slightUp" },
  { timestamp: "2026-07-17T12:10:00.000Z", value: 10, trend: "steady" },
  { timestamp: "2026-07-17T12:15:00.000Z", value: 10.1, trend: "slightUp" },
];

describe("glucose statistics", () => {
  it("calculates summary values", () => {
    expect(getAverage(readings)).toBe(7);
    expect(getLowest(readings)).toBe(3.9);
    expect(getHighest(readings)).toBe(10.1);
  });

  it("treats threshold boundary values as in range", () => {
    expect(getTimeInRangePercent(readings, 4, 10)).toBe(50);
  });

  it("returns safe empty-state values", () => {
    expect(getAverage([])).toBe(0);
    expect(getTimeInRangePercent([], 4, 10)).toBe(0);
  });
});
