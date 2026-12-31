import { describe, expect, it } from "vitest";
import {
  formatGlucoseValue,
  getGlucoseStatus,
  getTrendDisplay,
} from "./glucose";

describe("glucose presentation", () => {
  it("classifies boundary values consistently", () => {
    expect(getGlucoseStatus(3.9, 4, 10)).toBe("Low");
    expect(getGlucoseStatus(4, 4, 10)).toBe("In Range");
    expect(getGlucoseStatus(10, 4, 10)).toBe("In Range");
    expect(getGlucoseStatus(10.1, 4, 10)).toBe("High");
  });

  it("maps a trend to an accessible label and symbol", () => {
    expect(getTrendDisplay("slightDown")).toEqual({
      symbol: "↘",
      label: "Slight Down",
    });
  });

  it("uses sensor-limit labels beyond the display range", () => {
    expect(formatGlucoseValue(1.9)).toBe("LOW");
    expect(formatGlucoseValue(2)).toBe("2.0");
    expect(formatGlucoseValue(22)).toBe("22.0");
    expect(formatGlucoseValue(22.1)).toBe("HIGH");
    expect(formatGlucoseValue(5.5, "mg/dL")).toBe("99");
  });
});
