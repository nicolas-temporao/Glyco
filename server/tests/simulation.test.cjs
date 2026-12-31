const test = require("node:test");
const assert = require("node:assert/strict");
const { generateQualifiedSimulation } = require("../dist/simulation");

for (const scenario of [
  "stable",
  "meal-spike",
  "exercise",
  "overnight-low",
  "variable",
]) {
  test(
    scenario + " returns a reproducible day of aligned synthetic data",
    () => {
      const day = generateQualifiedSimulation(scenario, 1842);
      const repeat = generateQualifiedSimulation(scenario, 1842);
      const values = day.readings.map((r) => r.value);
      assert.equal(day.scenario, scenario);
      assert.equal(values.length, 288);
      assert.ok(values.every(Number.isFinite));
      assert.deepEqual(
        values,
        repeat.readings.map((r) => r.value),
      );
      const times = day.readings.map((r) => Date.parse(r.timestamp));
      for (let i = 1; i < times.length; i++)
        assert.equal(times[i] - times[i - 1], 300000);
      assert.ok(day.events.length > 0);
      for (const event of day.events) {
        const when = Date.parse(event.timestamp);
        assert.ok(when >= times[0] && when <= times.at(-1));
      }
    },
  );
}
