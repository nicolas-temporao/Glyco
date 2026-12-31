import CurrentReadingCard from "../components/CurrentReadingCard";
import SummaryCards from "../components/SummaryCards";
import QuickAddEvent from "../components/QuickAddEvent";
import { lazy, Suspense, useRef } from "react";
import { CalendarDays, Plus, RefreshCw, X, FlaskConical } from "lucide-react";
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
  const dialog = useRef<HTMLDialogElement>(null);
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
        <div>
          <h1>Glucose overview</h1>
          <div className="connection-status" role="status">
            {status === "loading" && "Loading simulation…"}
            {status === "connected" && latestReading && (
              <>
                <CalendarDays size={16} />
                {new Date(latestReading.timestamp).toLocaleDateString("en-CA", {
                  weekday: "short",
                  month: "short",
                  day: "numeric",
                  year: "numeric",
                })}
                <span>Simulated data</span>
              </>
            )}
            {status === "error" && (
              <>
                Could not update simulation.{" "}
                <button onClick={onRetry}>Retry</button>
              </>
            )}
          </div>
        </div>
        <div className="tools">
          <div className="scenario-control">
            <FlaskConical size={17} />
            <select
              value={scenario}
              onChange={(e) => setScenario(e.target.value as DemoScenario)}
              aria-label="Choose demo scenario"
              aria-describedby="scenario-description"
            >
              {demoScenarios.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.label}
                </option>
              ))}
            </select>
            <p id="scenario-description" className="sr-only">
              {scenarioNarrative}
            </p>
          </div>
          <button
            onClick={onGenerateScenario}
            className="square"
            aria-label="New sample"
            title="Generate another simulation"
          >
            <RefreshCw size={17} />
          </button>
          <button
            className="primary"
            onClick={() => dialog.current?.showModal()}
            aria-haspopup="dialog"
          >
            <Plus size={18} />
            Add event
          </button>
        </div>
      </div>
      <dialog
        ref={dialog}
        aria-labelledby="quick-add-title"
        onClick={(event) => {
          if (event.target === dialog.current) dialog.current.close();
        }}
      >
        <div className="modal-content">
          <button
            className="square close"
            onClick={() => dialog.current?.close()}
            aria-label="Close event form"
          >
            <X size={18} />
          </button>
          <QuickAddEvent onAdd={onAddEvent} />
        </div>
      </dialog>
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
              readings={filteredReadings}
              reading={latestReading}
              lowThreshold={lowThreshold}
              highThreshold={highThreshold}
              unit={unit}
            />
            <SummaryCards
              readings={filteredReadings}
              lowThreshold={lowThreshold}
              highThreshold={highThreshold}
              average={average}
              lowest={lowest}
              highest={highest}
              timeInRange={timeInRange}
              unit={unit}
            />
          </div>

          <Suspense
            fallback={<div className="chart-loading">Loading chart…</div>}
          >
            <GlucoseChartCard
              range={range}
              setRange={setRange}
              key={scenario + scenarioSeed}
              readings={filteredReadings}
              events={events}
              lowThreshold={lowThreshold}
              highThreshold={highThreshold}
              unit={unit}
            />
          </Suspense>

          <div className="scenario-note">
            <FlaskConical size={19} />
            <div>
              <strong>Simulation {scenarioSeed}</strong>
              <p>{scenarioNarrative}</p>
            </div>
          </div>
          <p className="simulation-disclaimer">
            For exploration only. Do not use for medical decisions.
          </p>
        </>
      )}
    </div>
  );
}

export default DashboardPage;
