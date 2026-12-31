import { lazy, Suspense, useEffect, useState } from "react";
import DashboardPage from "./pages/DashboardPage";
import type { HealthEvent } from "./types/event";
import type { Reading } from "./types/reading";
import type { DemoScenario, SimulationResponse } from "./types/scenario";
import type { Preferences } from "./types/preferences";
import {
  LayoutDashboard,
  ChartNoAxesCombined,
  Bell,
  CalendarDays,
  Settings2,
  FlaskConical,
  Activity,
} from "lucide-react";
import "./styles/layout.css";

type ActivePage = "home" | "insights" | "alerts" | "events" | "settings";
type Range = 3 | 6 | 12 | 24;
type ConnectionStatus = "loading" | "connected" | "error";

const API_URL = import.meta.env.VITE_API_URL ?? "http://127.0.0.1:3001";
const AlertsPage = lazy(() => import("./pages/AlertsPage"));
const SettingsPage = lazy(() => import("./pages/SettingsPage"));
const EventsPage = lazy(() => import("./pages/EventsPage"));
const InsightsPage = lazy(() => import("./pages/InsightsPage"));

function loadStoredEvents(): HealthEvent[] {
  try {
    return JSON.parse(
      localStorage.getItem("glyco-events") ?? "[]",
    ) as HealthEvent[];
  } catch {
    return [];
  }
}

function loadStoredThresholds() {
  try {
    const stored = JSON.parse(
      localStorage.getItem("glyco-thresholds") ?? "null",
    );
    if (
      stored &&
      Number.isFinite(stored.low) &&
      Number.isFinite(stored.high) &&
      stored.low < stored.high
    ) {
      return stored as { low: number; high: number };
    }
  } catch {
    // Use clinically familiar demo defaults when storage is unavailable or invalid.
  }
  return { low: 4, high: 10 };
}

function loadPreferences(): Preferences {
  try {
    const stored = JSON.parse(
      localStorage.getItem("glyco-preferences") ?? "null",
    ) as Partial<Preferences> | null;
    return {
      unit: stored?.unit === "mg/dL" ? "mg/dL" : "mmol/L",
      theme:
        stored?.theme === "dark" || stored?.theme === "light"
          ? stored.theme
          : "system",
    };
  } catch {
    return { unit: "mmol/L", theme: "system" };
  }
}

function App() {
  const [readings, setReadings] = useState<Reading[]>([]);
  const [status, setStatus] = useState<ConnectionStatus>("loading");
  const [refreshKey, setRefreshKey] = useState(0);
  const [range, setRange] = useState<Range>(24);
  const [scenario, setScenario] = useState<DemoScenario>("variable");
  const [scenarioSeed, setScenarioSeed] = useState(1842);
  const [scenarioNarrative, setScenarioNarrative] = useState("");
  const [scenarioEvents, setScenarioEvents] = useState<HealthEvent[]>([]);
  const [activePage, setActivePage] = useState<ActivePage>("home");
  const [events, setEvents] = useState<HealthEvent[]>(loadStoredEvents);
  const [thresholds, setThresholds] = useState(loadStoredThresholds);
  const [preferences, setPreferences] = useState<Preferences>(loadPreferences);
  const { low: lowThreshold, high: highThreshold } = thresholds;

  useEffect(() => {
    const controller = new AbortController();
    const fetchReadings = () => {
      setStatus((current) => (current === "connected" ? current : "loading"));
      fetch(
        `${API_URL}/api/simulation?scenario=${scenario}&seed=${scenarioSeed}`,
        { signal: controller.signal },
      )
        .then((res) => {
          if (!res.ok) throw new Error(`Request failed (${res.status})`);
          return res.json();
        })
        .then((data) => {
          const simulation = data as SimulationResponse;
          if (
            !Array.isArray(simulation.readings) ||
            !Array.isArray(simulation.events)
          )
            throw new Error("Invalid simulation response");
          setReadings(simulation.readings);
          setScenarioEvents(simulation.events);
          setScenarioNarrative(simulation.narrative);
          setScenarioSeed(simulation.seed);
          setStatus("connected");
        })
        .catch((error: unknown) => {
          if (error instanceof DOMException && error.name === "AbortError")
            return;
          setStatus("error");
        });
    };

    fetchReadings();

    const interval = setInterval(fetchReadings, 300000);

    return () => {
      controller.abort();
      clearInterval(interval);
    };
  }, [refreshKey, scenario, scenarioSeed]);

  useEffect(() => {
    localStorage.setItem("glyco-events", JSON.stringify(events));
  }, [events]);

  useEffect(() => {
    localStorage.setItem("glyco-thresholds", JSON.stringify(thresholds));
  }, [thresholds]);

  useEffect(() => {
    localStorage.setItem("glyco-preferences", JSON.stringify(preferences));
    const resolved =
      preferences.theme === "system"
        ? matchMedia("(prefers-color-scheme: dark)").matches
          ? "dark"
          : "light"
        : preferences.theme;
    document.documentElement.dataset.theme = resolved;
  }, [preferences]);

  const latestReading = readings[readings.length - 1];

  const pointsPerHour = 12;
  const numberOfPoints = range * pointsPerHour;
  const filteredReadings = readings.slice(-numberOfPoints);
  const chartEvents = [...scenarioEvents, ...events];
  const generateNewScenario = () => {
    const values = new Uint32Array(1);
    crypto.getRandomValues(values);
    setScenarioSeed(values[0] || 1);
  };

  const navItems = [
    { id: "home", label: "Dashboard", Icon: LayoutDashboard },
    { id: "insights", label: "Insights", Icon: ChartNoAxesCombined },
    { id: "alerts", label: "Alerts", Icon: Bell },
    { id: "events", label: "Events", Icon: CalendarDays },
    { id: "settings", label: "Settings", Icon: Settings2 },
  ] as const;

  return (
    <main className="app-layout">
      <aside className="sidebar">
        <div className="brand">
          <span>
            <Activity size={25} strokeWidth={2.5} />
          </span>
          Glyco
        </div>
        <nav aria-label="Main navigation">
          {navItems.map(({ id, label, Icon }) => (
            <button
              key={id}
              onClick={() => {
                setActivePage(id);
                window.scrollTo(0, 0);
              }}
              className="sidebar-button"
              aria-current={activePage === id ? "page" : undefined}
            >
              <Icon size={20} />
              {label}
            </button>
          ))}
        </nav>
        <div className="demo-info">
          <strong>
            <FlaskConical size={17} />
            Simulation mode
          </strong>
          <span>
            Fictional data only.
            <br />
            No sensor connected.
          </span>
        </div>
      </aside>
      <section className="main-content">
        <Suspense
          fallback={
            <div className="page-loading" role="status">
              Loading page…
            </div>
          }
        >
          {activePage === "home" && (
            <DashboardPage
              status={status}
              onRetry={() => setRefreshKey((key) => key + 1)}
              latestReading={latestReading}
              filteredReadings={filteredReadings}
              events={chartEvents}
              scenario={scenario}
              setScenario={setScenario}
              scenarioSeed={scenarioSeed}
              scenarioNarrative={scenarioNarrative}
              onGenerateScenario={generateNewScenario}
              onAddEvent={(event) =>
                setEvents((current) => [event, ...current])
              }
              unit={preferences.unit}
              range={range}
              setRange={setRange}
              lowThreshold={lowThreshold}
              highThreshold={highThreshold}
            />
          )}

          {activePage === "insights" && (
            <InsightsPage
              readings={readings}
              events={chartEvents}
              lowThreshold={lowThreshold}
              highThreshold={highThreshold}
              scenario={scenario}
              unit={preferences.unit}
            />
          )}

          {activePage === "alerts" && (
            <AlertsPage
              readings={readings}
              events={chartEvents}
              lowThreshold={lowThreshold}
              highThreshold={highThreshold}
              unit={preferences.unit}
            />
          )}

          {activePage === "settings" && (
            <SettingsPage
              lowThreshold={lowThreshold}
              highThreshold={highThreshold}
              onSave={setThresholds}
              preferences={preferences}
              onPreferencesChange={setPreferences}
              userEventCount={events.length}
              onClearEvents={() => setEvents([])}
            />
          )}

          {activePage === "events" && (
            <EventsPage
              events={events}
              scenarioEvents={scenarioEvents}
              setEvents={setEvents}
            />
          )}
        </Suspense>
      </section>
    </main>
  );
}

export default App;
