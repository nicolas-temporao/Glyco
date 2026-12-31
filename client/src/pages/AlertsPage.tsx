import type { Reading } from "../types/reading";
import type { HealthEvent } from "../types/event";
import type { GlucoseUnit } from "../types/preferences";
import { formatGlucoseValue, formatReadingTime } from "../utils/glucose";
import { getEpisodes } from "../utils/insights";
import {
  getEventEpisodeRelation,
  getEventPrimaryValue,
  getEventsNearEpisode,
  getEventUnit,
} from "../utils/events";
import "../styles/alerts.css";

type AlertsPageProps = {
  readings: Reading[];
  events: HealthEvent[];
  lowThreshold: number;
  highThreshold: number;
  unit: GlucoseUnit;
};

function AlertsPage({
  readings,
  events,
  lowThreshold,
  highThreshold,
  unit,
}: AlertsPageProps) {
  const episodes = getEpisodes(readings, lowThreshold, highThreshold).reverse();
  const latestTimestamp = readings.at(-1)?.timestamp;

  return (
    <div className="alerts-container">
      <div className="alerts-header">
        <h1 className="alerts-title">Alerts</h1>
        <p className="alerts-description">
          Grouped periods when glucose remained outside your configured target
          range.
        </p>
      </div>

      <div className="alerts-card">
        <div className="alerts-card-header">
          <h2>Glucose episodes</h2>
          <span className="alerts-count">{episodes.length}</span>
        </div>

        {episodes.length === 0 ? (
          <div className="alerts-empty">
            <p>No episodes detected.</p>
            <span>All readings in this scenario are within range.</span>
          </div>
        ) : (
          <div className="alerts-list">
            {episodes.map((episode) => {
              const active = episode.end === latestTimestamp;
              const relatedEvents = getEventsNearEpisode(episode, events);
              return (
                <div
                  key={`${episode.type}-${episode.start}`}
                  className={`alert-item alert-item-${episode.type}`}
                >
                  <div>
                    <div className="alert-heading">
                      <p className="alert-message">
                        {episode.type === "low"
                          ? "Low glucose episode"
                          : "High glucose episode"}
                      </p>
                      {active && <span className="alert-active">Active</span>}
                    </div>
                    <p className="alert-time">
                      {formatReadingTime(episode.start)}–
                      {formatReadingTime(episode.end)} ·{" "}
                      {episode.durationMinutes} minutes
                    </p>
                    {relatedEvents.length > 0 && (
                      <div className="alert-related">
                        <strong>Nearby events</strong>
                        {relatedEvents.map((event) => (
                          <span key={event.id}>
                            {event.type} · {getEventPrimaryValue(event)}{" "}
                            {getEventUnit(event.type)} ·{" "}
                            {getEventEpisodeRelation(event, episode)}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="alert-value-block">
                    {" "}
                    <p className="alert-context">
                      {episode.type === "low"
                        ? "Lowest reading"
                        : "Peak reading"}
                    </p>
                    <span className="alert-value">
                      {formatGlucoseValue(episode.extreme, unit)}
                    </span>
                    <span className="alert-unit">{unit}</span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

export default AlertsPage;
