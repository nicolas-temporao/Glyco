import { Crosshair, Waves, MoveVertical } from "lucide-react";
import { formatGlucoseValue } from "../utils/glucose";
import type { GlucoseUnit } from "../types/preferences";
import type { Reading } from "../types/reading";
type Props = {
  average: number;
  lowest: number;
  highest: number;
  lowThreshold: number;
  highThreshold: number;
  timeInRange: number;
  unit: GlucoseUnit;
  readings: Reading[];
};

export default function SummaryCards({
  average,
  lowest,
  highest,
  timeInRange,
  unit,
  readings,
  lowThreshold,
  highThreshold,
}: Props) {
  const minutes =
    readings.filter(
      (item) => item.value >= lowThreshold && item.value <= highThreshold,
    ).length * 5;
  return (
    <>
      <section className="metric tir">
        <h2>
          <Crosshair size={18} />
          Time in range
        </h2>
        <div className="number">
          {timeInRange}
          <small>%</small>
        </div>
        <p>
          {Math.floor(minutes / 60)}h {minutes % 60}m in range
        </p>
        <svg className="ring" viewBox="0 0 48 48" aria-hidden="true">
          <circle
            cx="24"
            cy="24"
            r="20"
            stroke="var(--soft)"
            strokeWidth="6"
            fill="none"
          />
          <circle
            cx="24"
            cy="24"
            r="20"
            stroke="var(--chart)"
            strokeWidth="6"
            fill="none"
            pathLength="100"
            strokeDasharray={timeInRange + " 100"}
            transform="rotate(-90 24 24)"
          />
        </svg>
      </section>
      <section className="metric">
        <h2>
          <Waves size={18} />
          Average glucose
        </h2>
        <div className="number">
          {formatGlucoseValue(average, unit)} <small>{unit}</small>
        </div>
        <p>{readings.length} readings</p>
      </section>
      <section className="metric extremes">
        <h2>
          <MoveVertical size={17} />
          Low &amp; high
        </h2>
        <div className="number">
          {formatGlucoseValue(lowest, unit)} <span>/</span>{" "}
          {formatGlucoseValue(highest, unit)}
        </div>
        <p>{unit}</p>
      </section>
    </>
  );
}
