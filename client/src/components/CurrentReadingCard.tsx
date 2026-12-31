import { Activity } from "lucide-react";
import type { Reading } from "../types/reading";
import type { GlucoseUnit } from "../types/preferences";
import {
  formatGlucoseValue,
  formatReadingTime,
  getGlucoseStatus,
  getTrendDisplay,
} from "../utils/glucose";
import "../styles/cards.css";

type Props = {
  reading?: Reading;
  readings: Reading[];
  lowThreshold: number;
  highThreshold: number;
  unit: GlucoseUnit;
};

export default function CurrentReadingCard({
  reading,
  readings,
  lowThreshold,
  highThreshold,
  unit,
}: Props) {
  if (!reading) return null;
  const trend = getTrendDisplay(reading.trend);
  const status = getGlucoseStatus(reading.value, lowThreshold, highThreshold);
  const values = readings.slice(-36).map((r) => r.value);
  const start = Math.min(...values);
  const spread = Math.max(1, Math.max(...values) - start);
  const path = values
    .map(
      (value, i) =>
        (i === 0 ? "M" : "L") +
        ((i * 180) / Math.max(values.length - 1, 1)).toFixed(2) +
        "," +
        (46 - ((value - start) / spread) * 36).toFixed(2),
    )
    .join(" ");
  return (
    <section className="current metric">
      <h2>
        <Activity size={18} /> Latest reading
      </h2>
      <div className="number">
        {formatGlucoseValue(reading.value, unit)}{" "}
        <span
          className="direction"
          aria-label={trend.label}
          title={trend.label}
        >
          {trend.symbol}
        </span>
        <small>{unit}</small>
      </div>
      <div className="reading-time">
        <span className="state" data-status={status}>
          {status}
        </span>
        {formatReadingTime(reading.timestamp)}
      </div>
      <svg
        className="spark"
        viewBox="0 0 180 60"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="fade" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#6dfac1" stopOpacity=".44" />
            <stop offset="100%" stopColor="#6dfac1" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path d={path + " V60 H0 Z"} fill="url(#fade)" />
        <path
          d={path}
          stroke="#70efc6"
          strokeWidth="2"
          fill="none"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
    </section>
  );
}
