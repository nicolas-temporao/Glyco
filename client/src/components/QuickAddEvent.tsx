import { useState } from "react";
import type { HealthEvent, HealthEventType } from "../types/event";
import { getEventFieldLabel, validateEvent } from "../utils/events";

type Props = { onAdd: (event: HealthEvent) => void };

function localDateTimeValue() {
  const now = new Date();
  return new Date(now.getTime() - now.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 16);
}

function QuickAddEvent({ onAdd }: Props) {
  const [type, setType] = useState<HealthEventType>("meal");
  const [value, setValue] = useState("");
  const [timestamp, setTimestamp] = useState(localDateTimeValue);
  const [message, setMessage] = useState("");

  const submit = () => {
    const amount = Number(value);
    const error = validateEvent(type, timestamp, amount);
    if (error) {
      setMessage(error);
      return;
    }
    const base = {
      id: crypto.randomUUID(),
      type,
      timestamp: new Date(timestamp).toISOString(),
      note: "Quick add",
    };
    const event: HealthEvent =
      type === "meal"
        ? { ...base, type, carbs: amount }
        : type === "insulin"
          ? { ...base, type, insulinUnits: amount, insulinType: "rapid" }
          : { ...base, type, durationMinutes: amount, intensity: "medium" };
    onAdd(event);
    setValue("");
    setTimestamp(localDateTimeValue());
    setMessage("Event added.");
  };

  return (
    <section className="quick-add" aria-labelledby="quick-add-title">
      <div className="quick-add-heading">
        <div>
          <h2 id="quick-add-title">Add event</h2>
          <p>Use fictional values for this simulation.</p>
        </div>
        <div className="quick-add-types">
          {(["meal", "insulin", "exercise"] as HealthEventType[]).map(
            (item) => (
              <button
                key={item}
                aria-pressed={type === item}
                className={type === item ? "active" : ""}
                onClick={() => {
                  setType(item);
                  setValue("");
                  setMessage("");
                }}
              >
                {item}
              </button>
            ),
          )}
        </div>
      </div>
      <div className="quick-add-fields">
        <label>
          <span>{getEventFieldLabel(type)}</span>
          <input
            type="number"
            min="0"
            step={type === "insulin" ? ".1" : "1"}
            value={value}
            onChange={(event) => setValue(event.target.value)}
          />
        </label>
        <label>
          <span>Date and time</span>
          <input
            type="datetime-local"
            value={timestamp}
            onChange={(event) => setTimestamp(event.target.value)}
          />
        </label>
        <button className="quick-add-submit" onClick={submit}>
          Add {type}
        </button>
      </div>
      {message && (
        <p
          className={
            message === "Event added." ? "quick-add-success" : "quick-add-error"
          }
          role="status"
        >
          {message}
        </p>
      )}
    </section>
  );
}

export default QuickAddEvent;
