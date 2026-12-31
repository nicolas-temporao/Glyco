import "../styles/cards.css";
import { formatGlucoseValue } from "../utils/glucose";
import type { GlucoseUnit } from "../types/preferences";

type SummaryCardsProps = {
  average: number;
  lowest: number;
  highest: number;
  timeInRange: number;
  unit: GlucoseUnit;
};

function SummaryCards({
  average,
  lowest,
  highest,
  timeInRange,
  unit,
}: SummaryCardsProps) {
  const cards = [
    { label: "Time in Range", value: `${timeInRange}%` },
    { label: "Average", value: `${formatGlucoseValue(average, unit)} ${unit}` },
    { label: "Low", value: `${formatGlucoseValue(lowest, unit)} ${unit}` },
    { label: "High", value: `${formatGlucoseValue(highest, unit)} ${unit}` },
  ];

  return (
    <div className="summary-grid">
      {cards.map((card) => (
        <div key={card.label} className="summary-card">
          <p className="summary-label">{card.label}</p>
          <p className="summary-value">{card.value}</p>
        </div>
      ))}
    </div>
  );
}

export default SummaryCards;
