import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceArea,
  ReferenceLine,
  ReferenceDot,
} from "recharts";
import type { Reading } from "../types/reading";
import type { HealthEvent } from "../types/event";
import type { GlucoseUnit } from "../types/preferences";
import {
  formatGlucoseValue,
  formatReadingTime,
  formatThreshold,
  mmolToMg,
  SENSOR_MAX,
  SENSOR_MIN,
} from "../utils/glucose";
import { getEventObservation } from "../utils/insights";
import { useState } from "react";
import "../styles/chart.css";
import "../styles/cards.css";

type GlucoseChartCardProps = {
  readings: Reading[];
  events: HealthEvent[];
  lowThreshold: number;
  highThreshold: number;
  unit: GlucoseUnit;
};

type TooltipProps = {
  active?: boolean;
  payload?: Array<{ value?: number | string }>;
  label?: string;
  eventMarkers: Array<HealthEvent & { chartTimestamp: string }>;
  unit: GlucoseUnit;
};

function getEventIcon(type: HealthEvent["type"]): string {
  if (type === "meal") return "M";
  if (type === "insulin") return "I";
  return "E";
}

function getEventYPosition(type: HealthEvent["type"]): number {
  if (type === "meal") return 20.5;
  if (type === "insulin") return 17.6;
  return 14.7;
}

function getEventDetails(event: HealthEvent): string {
  if (event.type === "meal") {
    return `${event.carbs ?? 0}g carbs`;
  }

  if (event.type === "insulin") {
    return `${event.insulinUnits ?? 0}u ${event.insulinType}`;
  }

  return `${event.durationMinutes ?? 0} min ${event.intensity}`;
}

function CustomTooltip({
  active,
  payload,
  label,
  eventMarkers,
  unit,
}: TooltipProps) {
  if (!active || !payload || payload.length === 0) {
    return null;
  }

  const value = payload[0].value;

  const matchingEvents = eventMarkers.filter(
    (event) => event.chartTimestamp === label,
  );

  return (
    <div className="custom-tooltip">
      <div className="custom-tooltip-time">
        {label ? new Date(label).toLocaleString() : ""}
      </div>

      <div className="custom-tooltip-reading">
        {formatGlucoseValue(Number(value), unit)} {unit}
      </div>

      {matchingEvents.length > 0 && (
        <div className="custom-tooltip-events">
          {matchingEvents.map((event) => (
            <div key={event.id} className="custom-tooltip-event">
              <strong>{event.type.toUpperCase()}</strong>
              <div>{getEventDetails(event)}</div>
              {event.note && <div>{event.note}</div>}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function findNearestReadingTimestamp(
  eventTimestamp: string,
  readings: Reading[],
): string | null {
  if (readings.length === 0) return null;

  let nearest = readings[0];
  let smallestDiff = Math.abs(
    new Date(eventTimestamp).getTime() - new Date(nearest.timestamp).getTime(),
  );

  for (const reading of readings) {
    const diff = Math.abs(
      new Date(eventTimestamp).getTime() -
        new Date(reading.timestamp).getTime(),
    );

    if (diff < smallestDiff) {
      nearest = reading;
      smallestDiff = diff;
    }
  }

  return smallestDiff <= 5 * 60 * 1000 ? nearest.timestamp : null;
}

function GlucoseChartCard({
  readings,
  events,
  lowThreshold,
  highThreshold,
  unit,
}: GlucoseChartCardProps) {
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const eventMarkers = events
    .map((event) => ({
      ...event,
      chartTimestamp: findNearestReadingTimestamp(event.timestamp, readings),
    }))
    .filter(
      (event): event is HealthEvent & { chartTimestamp: string } =>
        event.chartTimestamp !== null,
    );

  const selectedEvent = eventMarkers.find((item) => item.id === selectedId);
  const observation = selectedEvent
    ? getEventObservation(selectedEvent, readings, unit)
    : null;

  return (
    <section className="card chart-card">
      <h2 className="chart-title">Glucose Trend</h2>

      <p className="chart-subtitle">
        Target Range: {formatThreshold(lowThreshold, unit)} –{" "}
        {formatThreshold(highThreshold, unit)} {unit}
      </p>

      <div className="chart-wrapper">
        <ResponsiveContainer>
          <LineChart data={readings}>
            <CartesianGrid stroke="var(--chart-grid)" strokeDasharray="3 3" />

            <XAxis
              dataKey="timestamp"
              tickFormatter={formatReadingTime}
              tick={{ fontSize: 12, fill: "var(--chart-tick)" }}
              axisLine={false}
              tickLine={false}
              interval="preserveStartEnd"
              minTickGap={22}
            />

            <YAxis
              domain={[SENSOR_MIN, SENSOR_MAX]}
              allowDataOverflow
              tickFormatter={(value: number) =>
                String(unit === "mg/dL" ? Math.round(mmolToMg(value)) : value)
              }
              tick={{ fontSize: 12, fill: "var(--chart-tick)" }}
              axisLine={false}
              tickLine={false}
            />

            <ReferenceArea
              y1={SENSOR_MIN}
              y2={lowThreshold}
              fill="#fee2e2"
              fillOpacity={0.3}
            />

            <ReferenceArea
              y1={lowThreshold}
              y2={highThreshold}
              fill="#dcfce7"
              fillOpacity={0.3}
            />

            <ReferenceArea
              y1={highThreshold}
              y2={SENSOR_MAX}
              fill="#fef3c7"
              fillOpacity={0.3}
            />

            <ReferenceLine
              y={lowThreshold}
              stroke="#9ca3af"
              strokeOpacity={0.35}
              strokeDasharray="4 4"
            />

            <ReferenceLine
              y={highThreshold}
              stroke="#9ca3af"
              strokeOpacity={0.35}
              strokeDasharray="4 4"
            />

            <Tooltip
              content={
                <CustomTooltip eventMarkers={eventMarkers} unit={unit} />
              }
            />

            <Line
              type="linear"
              dataKey="value"
              isAnimationActive={false}
              stroke="#0b9e93"
              strokeWidth={2.5}
              dot={false}
              activeDot={{
                r: 4,
                fill: "#31cc23",
                stroke: "#0c6b17",
              }}
            />

            {eventMarkers.map((event) => (
              <ReferenceDot
                key={event.id}
                x={event.chartTimestamp}
                y={getEventYPosition(event.type)}
                r={10}
                fill={selectedEvent?.id === event.id ? "#096c68" : "#111827"}
                stroke="white"
                strokeWidth={2}
                onClick={() => setSelectedId(event.id)}
                label={{
                  value: getEventIcon(event.type),
                  position: "center",
                  fill: "white",
                  fontSize: 10,
                  fontWeight: 800,
                }}
              />
            ))}
          </LineChart>
        </ResponsiveContainer>
      </div>
      {eventMarkers.length > 0 && (
        <div className="chart-event-list" aria-label="Chart events">
          {eventMarkers.map((event) => (
            <button
              key={event.id}
              aria-pressed={selectedEvent?.id === event.id}
              className={selectedEvent?.id === event.id ? "active" : ""}
              onClick={() => setSelectedId(event.id)}
            >
              <span>{getEventIcon(event.type)}</span>
              {event.type} · {formatReadingTime(event.timestamp)}
            </button>
          ))}
        </div>
      )}
      {selectedEvent && (
        <div className="chart-event-detail" role="status">
          <div>
            <span className={`chart-event-badge ${selectedEvent.type}`}>
              {selectedEvent.type}
            </span>
            <strong>{getEventDetails(selectedEvent)}</strong>
            <p>
              {formatReadingTime(selectedEvent.timestamp)}
              {selectedEvent.note ? ` · ${selectedEvent.note}` : ""}
            </p>
            <p>
              {observation ??
                "Not enough nearby readings in this window to compare."}
            </p>
          </div>
          <button
            onClick={() => setSelectedId(null)}
            aria-label="Close event details"
          >
            Close
          </button>
        </div>
      )}
    </section>
  );
}

export default GlucoseChartCard;
