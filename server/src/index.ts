import express from "express";
import cors from "cors";

import { generateQualifiedSimulation, type Scenario } from "./simulation";

const app = express();
const PORT = Number(process.env.PORT ?? 3001);
app.use(cors());
app.use(express.json());

const scenarios: Scenario[] = [
  "stable",
  "meal-spike",
  "exercise",
  "overnight-low",
  "variable",
];
app.get("/api/health", (_req, res) => res.json({ message: "API is running" }));
app.get("/api/simulation", (req, res) => {
  const scenario =
    typeof req.query.scenario === "string" &&
    scenarios.includes(req.query.scenario as Scenario)
      ? (req.query.scenario as Scenario)
      : "meal-spike";
  const requestedSeed = Number(req.query.seed);
  const seed =
    Number.isInteger(requestedSeed) && requestedSeed > 0
      ? requestedSeed
      : Math.floor(Math.random() * 2_147_483_647);
  res.json(generateQualifiedSimulation(scenario, seed));
});

app.listen(PORT, "127.0.0.1", () =>
  console.log(`Server running on http://localhost:${PORT}`),
);
