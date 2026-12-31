import CurrentReadingCard from "../components/CurrentReadingCard";
import SummaryCards from "../components/SummaryCards";
import QuickAddEvent from "../components/QuickAddEvent";
import { lazy, Suspense } from "react";
import type { HealthEvent } from "../types/event";
import type { Reading } from "../types/reading";
import type { DemoScenario } from "../types/scenario";
import type { GlucoseUnit } from "../types/preferences";
import { demoScenarios } from "../types/scenario";
import {
  getAverage,
  getHighest,
  getLowest,
  getTimeInRangePercent,
} from "../utils/stats";
import "../styles/dashboard.css";
const GlucoseChartCard = lazy(() => import("../components/GlucoseChartCard"));

type DashboardPageProps = {
  status: "loading" | "connected" | "error";
  onRetry: () => void;
  latestReading?: Reading;
  filteredReadings: Reading[];
  range: 3 | 6 | 12 | 24;
  setRange: (range: 3 | 6 | 12 | 24) => void;
  lowThreshold: number;
  highThreshold: number;
  events: HealthEvent[];
  scenario: DemoScenario;
  setScenario: (scenario: DemoScenario) => void;
  scenarioSeed: number;
  scenarioNarrative: string;
  onGenerateScenario: () => void;
  onAddEvent: (event: HealthEvent) => void;
  unit: GlucoseUnit;
};

function DashboardPage({
  status,
  onRetry,
  events,
  scenario,
  setScenario,
  scenarioSeed,
  scenarioNarrative,
  onGenerateScenario,
  onAddEvent,
  unit,
  latestReading,
  filteredReadings,
  range,
  setRange,
  lowThreshold,
  highThreshold,
}: DashboardPageProps) {
  const average = getAverage(filteredReadings);
  const lowest = getLowest(filteredReadings);
  const highest = getHighest(filteredReadings);
  const timeInRange = getTimeInRangePercent(
    filteredReadings,
    lowThreshold,
    highThreshold,
  );

  return (
    <div className="dashboard-container">
      <div className="dashboard-header">
        <h1 className="dashboard-title">Glucose overview</h1>
        <div className={`connection-status connection-${status}`} role="status">
          {status === "loading" && "Loading glucose data…"}
          {status === "connected" && "Simulated data · No sensor connected"}
          {status === "error" && (
            <>
              Unable to load glucose data.{" "}
              <button onClick={onRetry}>Retry</button>
            </>
          )}
        </div>
      </div>

      <section className="scenario-control" aria-labelledby="scenario-title">
        <div>
          <h2 id="scenario-title">
            Demo scenario <span>#{scenarioSeed}</span>
          </h2>
          <p>
            {scenarioNarrative ||
              demoScenarios.find((item) => item.id === scenario)?.description}
          </p>
        </div>
        <div className="scenario-actions">
          <select
            value={scenario}
            onChange={(event) =>
              setScenario(event.target.value as DemoScenario)
            }
            aria-label="Choose demo scenario"
          >
            {demoScenarios.map((item) => (
              <option key={item.id} value={item.id}>
                {item.label}
              </option>
            ))}
          </select>
          <button onClick={onGenerateScenario}>New sample</button>
        </div>
      </section>

      {status === "loading" && filteredReadings.length === 0 && (
        <div className="dashboard-loading" aria-label="Loading dashboard">
          <div />
          <div />
          <div />
        </div>
      )}

      {status === "error" && filteredReadings.length === 0 && (
        <div className="dashboard-error-state">
          <h2>Glucose data is unavailable</h2>
          <p>Start the demo API or try the connection again.</p>
          <button onClick={onRetry}>Try again</button>
        </div>
      )}

      {filteredReadings.length > 0 && (
        <>
          <div className="metrics-row">
            <CurrentReadingCard
              reading={latestReading}
              lowThreshold={lowThreshold}
              highThreshold={highThreshold}
              unit={unit}
            />
            <SummaryCards
              average={average}
              lowest={lowest}
              highest={highest}
              timeInRange={timeInRange}
              unit={unit}
            />
          </div>

          <div className="range-section">
            <p className="range-label">Time window</p>

            <div className="range-buttons">
              {[3, 6, 12, 24].map((selectedRange) => (
                <button
                  key={selectedRange}
                  aria-pressed={range === selectedRange}
                  onClick={() => setRange(selectedRange as 3 | 6 | 12 | 24)}
                  className={`range-button ${
                    range === selectedRange ? "active" : ""
                  }`}
                >
                  {selectedRange}h
                </button>
              ))}
            </div>
          </div>

          <Suspense
            fallback={<div className="chart-loading">Loading chart…</div>}
          >
            <GlucoseChartCard
              key={scenario + scenarioSeed}
              readings={filteredReadings}
              events={events}
              lowThreshold={lowThreshold}
              highThreshold={highThreshold}
              unit={unit}
            />
          </Suspense>
          <QuickAddEvent onAdd={onAddEvent} />
          <p className="simulation-disclaimer">
            Fictional data for exploring patterns. Do not use for medical
            decisions.
          </p>
        </>
      )}
    </div>
  );
}

export default DashboardPage;
