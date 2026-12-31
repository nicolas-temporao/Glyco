import type { Reading } from "../types/reading";
import type { GlucoseUnit } from "../types/preferences";
import {
  getGlucoseStatus,
  getTrendDisplay,
  formatReadingTime,
  formatGlucoseValue,
} from "../utils/glucose";
import "../styles/cards.css";

type CurrentReadingCardProps = {
  reading?: Reading;
  lowThreshold: number;
  highThreshold: number;
  unit: GlucoseUnit;
};

function CurrentReadingCard({
  reading,
  lowThreshold,
  highThreshold,
  unit,
}: CurrentReadingCardProps) {
  const status = reading
    ? getGlucoseStatus(reading.value, lowThreshold, highThreshold)
    : null;

  const trendDisplay = reading ? getTrendDisplay(reading.trend) : null;

  return (
    <section className="card current-reading-card">
      <div className="current-reading-info">
        <h2>Current Glucose</h2>

        {reading ? (
          <>
            <p className="current-reading-subtext">
              Last updated: {formatReadingTime(reading.timestamp)}
            </p>

            <p className="glucose-status">{status}</p>

            <p className="glucose-trend-label">Trend: {trendDisplay?.label}</p>
          </>
        ) : (
          <p>No current reading available.</p>
        )}
      </div>

      {reading && (
        <div className="glucose-circle">
          <div
            className={`glucose-value ${reading.value < 2 || reading.value > 22 ? "glucose-value-limit" : ""}`}
          >
            {formatGlucoseValue(reading.value, unit)}
          </div>
          <div className="glucose-arrow">{trendDisplay?.symbol}</div>
          <div className="glucose-unit">{unit}</div>
        </div>
      )}
    </section>
  );
}

export default CurrentReadingCard;
