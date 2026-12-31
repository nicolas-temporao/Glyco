type Trend =
  | "doubleUp"
  | "up"
  | "slightUp"
  | "steady"
  | "slightDown"
  | "down"
  | "doubleDown";
export type Scenario =
  | "stable"
  | "meal-spike"
  | "exercise"
  | "overnight-low"
  | "variable";
type Reading = { timestamp: string; value: number; trend: Trend };
type DemoEvent = {
  id: string;
  type: "meal" | "insulin" | "exercise";
  timestamp: string;
  note: string;
  carbs?: number;
  absorption?: "fast" | "medium" | "slow";
  insulinUnits?: number;
  insulinType?: "rapid" | "long";
  durationMinutes?: number;
  intensity?: "low" | "medium" | "high";
};
type SimEvent = DemoEvent & {
  minute: number;
  amplitude: number;
  delay: number;
  peak: number;
};

function mulberry32(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let value = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    value = (value + Math.imul(value ^ (value >>> 7), 61 | value)) ^ value;
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

function between(random: () => number, min: number, max: number) {
  return min + random() * (max - min);
}
function rounded(value: number, places = 1) {
  const power = 10 ** places;
  return Math.round(value * power) / power;
}
function getTrend(change: number): Trend {
  if (change >= 0.4) return "doubleUp";
  if (change >= 0.25) return "up";
  if (change >= 0.1) return "slightUp";
  if (change <= -0.4) return "doubleDown";
  if (change <= -0.25) return "down";
  if (change <= -0.1) return "slightDown";
  return "steady";
}

function effectAt(minute: number, event: SimEvent) {
  const elapsed = minute - event.minute - event.delay;
  if (elapsed <= 0) return 0;
  const x = elapsed / event.peak;
  const curve = x * Math.exp(1 - x);
  return event.amplitude * curve * (event.type === "meal" ? 1 : -1);
}

function generateSimulation(scenario: Scenario, seed: number) {
  const random = mulberry32(seed);
  const end = Date.now();
  const start = end - 1435 * 60_000;
  const sensitivity = between(random, 0.85, 1.15);
  const events: SimEvent[] = [];
  const timestamp = (minute: number) =>
    new Date(start + minute * 60_000).toISOString();
  const addMeal = (
    minute: number,
    carbs: number,
    absorption: "fast" | "medium" | "slow",
    note: string,
  ) => {
    const peakRange =
      absorption === "fast"
        ? [50, 70]
        : absorption === "slow"
          ? [95, 135]
          : [70, 100];
    events.push({
      id: `meal-${minute}`,
      type: "meal",
      minute,
      timestamp: timestamp(minute),
      carbs: Math.round(carbs),
      absorption,
      note,
      amplitude: carbs * between(random, 0.065, 0.085),
      delay: between(random, 10, 25),
      peak: between(random, peakRange[0], peakRange[1]),
    });
  };
  const addInsulin = (
    minute: number,
    units: number,
    note: string,
    insulinType: "rapid" | "long" = "rapid",
  ) => {
    events.push({
      id: `insulin-${minute}`,
      type: "insulin",
      minute,
      timestamp: timestamp(minute),
      insulinUnits: rounded(units),
      insulinType,
      note,
      amplitude: units * between(random, 0.58, 0.78) * sensitivity,
      delay:
        insulinType === "rapid"
          ? between(random, 10, 20)
          : between(random, 60, 100),
      peak:
        insulinType === "rapid"
          ? between(random, 80, 115)
          : between(random, 300, 420),
    });
  };
  const addExercise = (
    minute: number,
    duration: number,
    intensity: "low" | "medium" | "high",
    note: string,
  ) => {
    const multiplier =
      intensity === "high" ? 0.065 : intensity === "medium" ? 0.05 : 0.032;
    events.push({
      id: `exercise-${minute}`,
      type: "exercise",
      minute,
      timestamp: timestamp(minute),
      durationMinutes: duration,
      intensity,
      note,
      amplitude: duration * multiplier * sensitivity,
      delay: between(random, 20, 40),
      peak: between(random, 90, 150),
    });
  };

  let baseline = between(random, 5.6, 6.4);
  let narrative = "Balanced meals and insulin produce a mostly stable day.";
  if (scenario === "stable") {
    [
      [420, 42],
      [750, 55],
      [1110, 48],
    ].forEach(([minute, carbs], index) => {
      addInsulin(
        minute - 10,
        carbs / between(random, 11, 14),
        `Demo ${["breakfast", "lunch", "dinner"][index]} dose`,
      );
      addMeal(
        minute,
        carbs,
        "medium",
        `Demo ${["breakfast", "lunch", "dinner"][index]}`,
      );
    });
  } else if (scenario === "meal-spike") {
    const minute = Math.round(between(random, 990, 1060));
    const carbs = between(random, 90, 115);
    const delay = Math.round(between(random, 10, 25));
    addMeal(minute, carbs, "fast", "High-carbohydrate demo meal");
    if (seed % 97 === 0) events[events.length - 1].amplitude *= 3;
    addInsulin(
      minute + delay,
      carbs / between(random, 22, 28),
      `Rapid insulin taken ${delay} minutes after the meal`,
    );
    narrative = `A fast-absorbing ${Math.round(carbs)} g meal is followed by a deliberately late, conservative insulin dose, producing a delayed post-meal high.`;
  } else if (scenario === "exercise") {
    const mealMinute = Math.round(between(random, 720, 780));
    const exerciseMinute = Math.round(between(random, 990, 1050));
    const carbs = between(random, 45, 65);
    addInsulin(
      mealMinute - 10,
      carbs / between(random, 11, 14),
      "Demo meal dose",
    );
    addMeal(mealMinute, carbs, "medium", "Balanced demo meal");
    addExercise(
      exerciseMinute,
      Math.round(between(random, 35, 55)),
      "medium",
      "Moderate demo workout",
    );
    narrative =
      "A balanced meal and insulin dose are followed several hours later by moderate exercise, with a delayed glucose-lowering effect.";
  } else if (scenario === "overnight-low") {
    baseline = between(random, 8.5, 9.4);
    const minute = Math.round(between(random, 70, 120));
    const units = between(random, 8, 9.25);
    addInsulin(minute, units, "Correction dose for an overnight high");
    if (seed % 53 === 0) events[events.length - 1].amplitude *= 1.45;
    narrative = `A ${rounded(units)} unit correction treats an overnight high but has a stronger-than-needed delayed effect, resulting in a low episode.`;
  } else {
    const firstMeal = 350,
      secondMeal = 870;
    addMeal(
      firstMeal,
      between(random, 85, 105),
      "fast",
      "High-carbohydrate demo breakfast",
    );
    addInsulin(
      firstMeal + 35,
      between(random, 2.5, 3.5),
      "Delayed conservative breakfast dose",
    );
    addInsulin(
      610,
      between(random, 3.8, 4.8),
      "Correction dose for the breakfast high",
    );
    if (seed % 53 === 0) events[events.length - 1].amplitude *= 1.45;
    addMeal(secondMeal, between(random, 65, 85), "fast", "Demo late meal");
    addInsulin(secondMeal - 5, between(random, 3.5, 4.5), "Demo meal dose");
    addExercise(
      1160,
      Math.round(between(random, 40, 55)),
      "medium",
      "Demo evening activity",
    );
    narrative =
      "A fast breakfast with delayed insulin causes a high, a strong correction later drives glucose low, and another meal plus evening activity create further swings.";
  }

  const readings: Reading[] = [];
  let noise = 0;
  let previous = baseline;
  for (let minute = 0; minute < 1440; minute += 5) {
    const noiseStrength =
      scenario === "variable" ? 0.34 : scenario === "stable" ? 0.1 : 0.2;
    noise = noise * 0.86 + (random() - 0.5) * noiseStrength;
    const circadian = Math.sin((minute / 1440) * Math.PI * 4) * 0.16;
    const eventEffect = events.reduce(
      (sum, event) => sum + effectAt(minute, event),
      0,
    );
    const value = rounded(
      Math.max(1.8, Math.min(22.2, baseline + circadian + eventEffect + noise)),
    );
    readings.push({
      timestamp: timestamp(minute),
      value,
      trend: getTrend(value - previous),
    });
    previous = value;
  }

  return {
    scenario,
    seed,
    narrative,
    readings,
    events: events.map(
      ({
        minute: _minute,
        amplitude: _amplitude,
        delay: _delay,
        peak: _peak,
        ...event
      }) => event,
    ),
  };
}

export function generateQualifiedSimulation(
  scenario: Scenario,
  requestedSeed: number,
) {
  let candidate = generateSimulation(scenario, requestedSeed);
  const allowSensorLimit = requestedSeed % 53 === 0;
  for (let attempt = 0; attempt < 40; attempt++) {
    const values = candidate.readings.map((reading) => reading.value);
    const minimum = Math.min(...values);
    const maximum = Math.max(...values);
    const qualifies =
      scenario === "stable"
        ? minimum >= 4.2 && maximum <= 9.8
        : scenario === "meal-spike"
          ? maximum >= 10.5
          : scenario === "overnight-low"
            ? minimum <= 3.8 && (allowSensorLimit || minimum >= 2)
            : scenario === "variable"
              ? minimum <= 3.8 &&
                maximum >= 10.5 &&
                (allowSensorLimit || minimum >= 2)
              : minimum <= 4.5;
    if (qualifies) return candidate;
    candidate = generateSimulation(scenario, requestedSeed + attempt + 1);
  }
  return candidate;
}
