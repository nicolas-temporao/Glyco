import EventIcon from "../components/EventIcon";
import type { HealthEvent } from "../types/event";
import type { Reading } from "../types/reading";
import type { DemoScenario } from "../types/scenario";
import type { GlucoseUnit } from "../types/preferences";
import { demoScenarios } from "../types/scenario";
import { formatGlucoseValue, formatReadingTime } from "../utils/glucose";
import {
  getEpisodes,
  getEventObservation,
  getStandardDeviation,
} from "../utils/insights";
import { getAverage, getTimeInRangePercent } from "../utils/stats";
import "../styles/insights.css";

type Props = {
  readings: Reading[];
  events: HealthEvent[];
  lowThreshold: number;
  highThreshold: number;
  scenario: DemoScenario;
  unit: GlucoseUnit;
};

function InsightsPage({
  readings,
  events,
  lowThreshold,
  highThreshold,
  scenario,
  unit,
}: Props) {
  const episodes = getEpisodes(readings, lowThreshold, highThreshold);
  const observations = events
    .map((event) => ({
      event,
      text: getEventObservation(event, readings, unit),
    }))
    .filter((item) => item.text);
  const scenarioLabel = demoScenarios.find(
    (item) => item.id === scenario,
  )?.label;

  return (
    <div className="insights-container">
      <header className="insights-header">
        <h1>Daily insights</h1>
        <p>
          <strong>{scenarioLabel}</strong> · Last 24 hours of simulated
          readings.
        </p>
      </header>

      <div className="insights-metrics">
        <article>
          <span>Time in range</span>
          <strong>
            {getTimeInRangePercent(readings, lowThreshold, highThreshold)}%
          </strong>
        </article>
        <article>
          <span>Average glucose</span>
          <strong>{formatGlucoseValue(getAverage(readings), unit)}</strong>
          <small>{unit}</small>
        </article>
        <article>
          <span>Variability</span>
          <strong>
            {unit === "mg/dL"
              ? Math.round(getStandardDeviation(readings) * 18.0182)
              : getStandardDeviation(readings).toFixed(1)}
          </strong>
          <small>{unit} standard deviation</small>
        </article>
        <article>
          <span>Episodes</span>
          <strong>{episodes.length}</strong>
          <small>outside target</small>
        </article>
      </div>

      <div className="insights-grid">
        <section className="insight-card">
          <h2>Event observations</h2>
          <p className="insight-method">
            Changes over 90 min after meals, 150 min after exercise or rapid
            insulin, and 240 min after long-acting insulin. Timing doesn’t imply
            causation.
          </p>
          {observations.length ? (
            observations.map(({ event, text }) => (
              <div className="observation" key={event.id}>
                <EventIcon type={event.type} />
                <div>
                  <strong>
                    {event.type} · {formatReadingTime(event.timestamp)}
                  </strong>
                  <p>{text}</p>
                </div>
              </div>
            ))
          ) : (
            <p className="insights-empty">
              No events fall within this scenario’s analysis window.
            </p>
          )}
        </section>
        <section className="insight-card">
          <h2>Out-of-range episodes</h2>
          {episodes.length ? (
            episodes.map((episode) => (
              <div
                className={`episode episode-${episode.type}`}
                key={`${episode.type}-${episode.start}`}
              >
                <div>
                  <strong>
                    {episode.type === "high" ? "High episode" : "Low episode"}
                  </strong>
                  <p>
                    {formatReadingTime(episode.start)}–
                    {formatReadingTime(episode.end)}
                  </p>
                </div>
                <div className="episode-value">
                  <strong>{formatGlucoseValue(episode.extreme, unit)}</strong>
                  <span>
                    {unit} · {episode.durationMinutes} min
                  </span>
                </div>
              </div>
            ))
          ) : (
            <p className="insights-empty">
              No readings moved outside the configured target range.
            </p>
          )}
        </section>
      </div>
    </div>
  );
}

export default InsightsPage;
