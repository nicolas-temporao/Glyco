import {
  ComposedChart,
  Area,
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
import EventIcon from "./EventIcon";
import { X, ListFilter } from "lucide-react";
import { useState, useEffect, useRef } from "react";
import "../styles/chart.css";
import "../styles/cards.css";

type GlucoseChartCardProps = {
  range: 3 | 6 | 12 | 24;
  setRange: (range: 3 | 6 | 12 | 24) => void;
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
  range,
  setRange,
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
    )
    .sort((a, b) => a.timestamp.localeCompare(b.timestamp));

  const selectedEvent = eventMarkers.find((item) => item.id === selectedId);
  const timeline = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const list = timeline.current;
    const details = list?.querySelector<HTMLElement>(".chart-event-detail");
    if (!list || !details) return;
    const row = details.parentElement;
    if (!row) return;
    const offset =
      row.getBoundingClientRect().top - list.getBoundingClientRect().top;
    if (offset < 0 || offset + row.offsetHeight > list.clientHeight)
      list.scrollTop += offset;
  }, [selectedId]);
  const observation = selectedEvent
    ? getEventObservation(selectedEvent, readings, unit)
    : null;

  const max = Math.max(highThreshold, ...readings.map((r) => r.value));
  const top = Math.min(SENSOR_MAX, Math.max(12, Math.ceil((max + 1) / 2) * 2));
  const bottom = Math.min(SENSOR_MIN, ...readings.map((r) => r.value));
  const ticks = Array.from(
    { length: Math.ceil((top - bottom) / 2) + 1 },
    (_, i) => 2 + i * 2,
  ).filter((t) => t <= top);
  const visibleTicks = readings
    .filter(
      (_, i) =>
        i % Math.ceil(readings.length / 6) === 0 || i === readings.length - 1,
    )
    .map((item) => item.timestamp);

  return (
    <section className="chart-layout">
      <div className="panel chart-card">
        <div className="range-section">
          <div>
            <h2>Glucose trend</h2>
            <p className="chart-subtitle">
              {unit} · Last {range} hours
            </p>
          </div>
          <div className="range-buttons" role="group" aria-label="Chart range">
            {([3, 6, 12, 24] as const).map((value) => (
              <button
                key={value}
                onClick={() => setRange(value)}
                aria-pressed={value === range}
              >
                {value}h
              </button>
            ))}
          </div>
        </div>
        <div className="chart-wrapper">
          <ResponsiveContainer>
            <ComposedChart
              data={readings}
              margin={{ top: 18, right: 20, bottom: 4, left: 0 }}
            >
              <defs>
                <linearGradient id="glucose-fill" x1="0" x2="0" y1="0" y2="1">
                  <stop
                    offset="0%"
                    stopColor="var(--chart)"
                    stopOpacity={0.2}
                  />
                  <stop
                    offset="100%"
                    stopColor="var(--chart)"
                    stopOpacity={0}
                  />
                </linearGradient>
              </defs>
              <CartesianGrid
                stroke="var(--grid)"
                vertical={false}
                strokeDasharray="4 4"
              />
              <XAxis
                dataKey="timestamp"
                tickFormatter={formatReadingTime}
                ticks={visibleTicks}
                tick={{ fontSize: 12, fill: "var(--muted)" }}
                tickMargin={12}
                axisLine={false}
                tickLine={false}
                interval="preserveStartEnd"
                minTickGap={12}
              />
              <YAxis
                width={38}
                domain={[bottom, top]}
                ticks={ticks}
                tickFormatter={(n: number) =>
                  String(unit === "mg/dL" ? Math.round(mmolToMg(n)) : n)
                }
                tick={{ fontSize: 12, fill: "var(--muted)" }}
                tickMargin={10}
                axisLine={false}
                tickLine={false}
              />
              <ReferenceArea
                y1={lowThreshold}
                y2={highThreshold}
                fill="var(--chart)"
                fillOpacity={0.07}
              />
              {[lowThreshold, highThreshold].map((value) => (
                <ReferenceLine
                  key={value}
                  y={value}
                  stroke="var(--chart)"
                  strokeOpacity={0.62}
                  strokeDasharray="5 5"
                />
              ))}
              <Area
                type="linear"
                dataKey="value"
                stroke="none"
                fill="url(#glucose-fill)"
                isAnimationActive={false}
                tooltipType="none"
                activeDot={false}
              />
              <Line
                type="linear"
                dataKey="value"
                stroke="var(--chart)"
                strokeWidth={2.8}
                isAnimationActive={false}
                dot={false}
                activeDot={{ r: 5, strokeWidth: 2, stroke: "var(--panel)" }}
              />
              <Tooltip
                cursor={{ stroke: "var(--muted)", strokeDasharray: "3 4" }}
                content={
                  <CustomTooltip eventMarkers={eventMarkers} unit={unit} />
                }
              />
              {selectedEvent && (
                <ReferenceLine
                  x={selectedEvent.chartTimestamp}
                  stroke="var(--ink)"
                  strokeDasharray="3 3"
                />
              )}
              {[...eventMarkers]
                .sort(
                  (a, b) =>
                    Number(a.id === selectedId) - Number(b.id === selectedId),
                )
                .map((item) => {
                  const point = readings.find(
                    (reading) => reading.timestamp === item.chartTimestamp,
                  );
                  if (!point) return null;
                  return (
                    <ReferenceDot
                      key={item.id}
                      x={item.chartTimestamp}
                      y={point.value}
                      r={selectedId === item.id ? 8 : 5.5}
                      stroke="var(--panel)"
                      strokeWidth={2.2}
                      fill={"var(--" + item.type + ")"}
                      style={{ cursor: "pointer" }}
                      onClick={() => setSelectedId(item.id)}
                    />
                  );
                })}
            </ComposedChart>
          </ResponsiveContainer>
        </div>
        <div className="legend">
          <span>
            <i />
            Target {formatThreshold(lowThreshold, unit)}–
            {formatThreshold(highThreshold, unit)} {unit}
          </span>
          <span className="meal">Meal</span>
          <span className="insulin">Insulin</span>
          <span className="exercise">Exercise</span>
        </div>
      </div>
      <div className="panel history">
        <h2>
          Event timeline <span>{eventMarkers.length}</span>
        </h2>
        {!eventMarkers.length && (
          <p className="empty">
            <ListFilter size={22} />
            No events in the last {range} hours.
          </p>
        )}
        <div ref={timeline} className="chart-event-list">
          {eventMarkers.map((item) => {
            const selected = selectedEvent?.id === item.id;
            return (
              <div className={item.type} key={item.id}>
                <button
                  aria-pressed={selected}
                  onClick={() => setSelectedId(selected ? null : item.id)}
                >
                  <EventIcon type={item.type} />
                  <span>
                    <strong>{item.type}</strong>
                    <small>{getEventDetails(item)}</small>
                  </span>
                  <time>{formatReadingTime(item.timestamp)}</time>
                </button>
                {selected && (
                  <div className="chart-event-detail" role="status">
                    <button
                      aria-label="Close event details"
                      onClick={() => setSelectedId(null)}
                    >
                      <X size={16} />
                    </button>
                    {item.note && <strong>{item.note}</strong>}
                    <p>
                      {observation ??
                        "Not enough readings in this window to compare."}
                    </p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
export default GlucoseChartCard;
