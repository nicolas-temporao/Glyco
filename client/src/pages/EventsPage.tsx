import EventIcon from "../components/EventIcon";
import { useState } from "react";
import type { HealthEvent, HealthEventType } from "../types/event";
import { validateEvent } from "../utils/events";
import "../styles/events.css";

type EventsPageProps = {
  events: HealthEvent[];
  scenarioEvents: HealthEvent[];
  setEvents: React.Dispatch<React.SetStateAction<HealthEvent[]>>;
};

function EventsPage({ events, scenarioEvents, setEvents }: EventsPageProps) {
  const [eventType, setEventType] = useState<HealthEventType>("meal");

  const [timestamp, setTimestamp] = useState("");
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);

  // Meal
  const [carbs, setCarbs] = useState("");

  // Insulin
  const [insulinUnits, setInsulinUnits] = useState("");
  const [insulinType, setInsulinType] = useState<"rapid" | "long">("rapid");

  // Exercise
  const [durationMinutes, setDurationMinutes] = useState("");
  const [intensity, setIntensity] = useState<"low" | "medium" | "high">(
    "medium",
  );
  const displayedEvents = [...scenarioEvents, ...events].sort(
    (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime(),
  );

  const resetForm = () => {
    setTimestamp("");
    setNote("");
    setCarbs("");
    setInsulinUnits("");
    setDurationMinutes("");
    setError("");
    setEditingId(null);
  };

  const startEditing = (event: HealthEvent) => {
    const date = new Date(event.timestamp);
    setEditingId(event.id);
    setEventType(event.type);
    setTimestamp(
      new Date(date.getTime() - date.getTimezoneOffset() * 60000)
        .toISOString()
        .slice(0, 16),
    );
    setNote(event.note ?? "");
    setCarbs(event.type === "meal" ? String(event.carbs ?? "") : "");
    setInsulinUnits(
      event.type === "insulin" ? String(event.insulinUnits ?? "") : "",
    );
    setInsulinType(event.insulinType ?? "rapid");
    setDurationMinutes(
      event.type === "exercise" ? String(event.durationMinutes ?? "") : "",
    );
    setIntensity(event.intensity ?? "medium");
    setError("");
  };

  const handleAddEvent = () => {
    const numericValue =
      eventType === "meal"
        ? Number(carbs)
        : eventType === "insulin"
          ? Number(insulinUnits)
          : Number(durationMinutes);
    const validationError = validateEvent(eventType, timestamp, numericValue);
    if (validationError) {
      setError(validationError);
      return;
    }

    const newEvent: HealthEvent = {
      id: editingId ?? crypto.randomUUID(),
      type: eventType,
      timestamp: new Date(timestamp).toISOString(),
      note: note.trim(),
    };

    if (eventType === "meal") {
      newEvent.carbs = Number(carbs);
    }

    if (eventType === "insulin") {
      newEvent.insulinUnits = Number(insulinUnits);
      newEvent.insulinType = insulinType;
    }

    if (eventType === "exercise") {
      newEvent.durationMinutes = Number(durationMinutes);
      newEvent.intensity = intensity;
    }

    setEvents((prev) =>
      editingId
        ? prev.map((event) => (event.id === editingId ? newEvent : event))
        : [newEvent, ...prev],
    );
    resetForm();
  };

  return (
    <div className="events-container">
      <div className="events-header">
        <h1 className="events-title">Events</h1>

        <p className="events-description">
          Log simulated meals, insulin and exercise. Your entries stay in this
          browser.
        </p>
      </div>

      <div className="events-layout">
        {/* Form Card */}
        <div className="events-form-card">
          <h2>{editingId ? "Edit Event" : "Add Event"}</h2>

          <div className="events-form-group">
            <label htmlFor="event-type">Event Type</label>

            <select
              value={eventType}
              id="event-type"
              onChange={(e) => setEventType(e.target.value as HealthEventType)}
              className="events-input"
            >
              <option value="meal">Meal</option>
              <option value="insulin">Insulin</option>
              <option value="exercise">Exercise</option>
            </select>
          </div>

          <div className="events-form-group">
            <label htmlFor="event-time">Date and time</label>

            <input
              id="event-time"
              type="datetime-local"
              value={timestamp}
              onChange={(e) => setTimestamp(e.target.value)}
              className="events-input"
            />
          </div>

          {/* Meal */}
          {eventType === "meal" && (
            <div className="events-form-group">
              <label htmlFor="event-carbs">Carbs (g)</label>

              <input
                type="number"
                id="event-carbs"
                min="1"
                max="500"
                value={carbs}
                onChange={(e) => setCarbs(e.target.value)}
                className="events-input"
              />
            </div>
          )}

          {/* Insulin */}
          {eventType === "insulin" && (
            <>
              <div className="events-form-group">
                <label htmlFor="event-units">Units</label>

                <input
                  type="number"
                  id="event-units"
                  min="0.1"
                  max="100"
                  step="0.1"
                  value={insulinUnits}
                  onChange={(e) => setInsulinUnits(e.target.value)}
                  className="events-input"
                />
              </div>

              <div className="events-form-group">
                <label htmlFor="insulin-type">Insulin Type</label>

                <select
                  value={insulinType}
                  id="insulin-type"
                  onChange={(e) =>
                    setInsulinType(e.target.value as "rapid" | "long")
                  }
                  className="events-input"
                >
                  <option value="rapid">Rapid Acting</option>
                  <option value="long">Long Acting</option>
                </select>
              </div>
            </>
          )}

          {/* Exercise */}
          {eventType === "exercise" && (
            <>
              <div className="events-form-group">
                <label htmlFor="event-duration">Duration (minutes)</label>

                <input
                  type="number"
                  id="event-duration"
                  min="1"
                  max="1440"
                  value={durationMinutes}
                  onChange={(e) => setDurationMinutes(e.target.value)}
                  className="events-input"
                />
              </div>

              <div className="events-form-group">
                <label htmlFor="event-intensity">Intensity</label>

                <select
                  value={intensity}
                  id="event-intensity"
                  onChange={(e) =>
                    setIntensity(e.target.value as "low" | "medium" | "high")
                  }
                  className="events-input"
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                </select>
              </div>
            </>
          )}

          <div className="events-form-group">
            <label htmlFor="event-note">Note</label>

            <textarea
              value={note}
              id="event-note"
              maxLength={240}
              onChange={(e) => setNote(e.target.value)}
              className="events-textarea"
            />
          </div>

          {error && (
            <p className="events-error" role="alert">
              {error}
            </p>
          )}

          <button onClick={handleAddEvent} className="events-submit-button">
            {editingId ? "Save Changes" : "Add Event"}
          </button>
          {editingId && (
            <button className="events-cancel-button" onClick={resetForm}>
              Cancel editing
            </button>
          )}
        </div>

        {/* Events List */}
        <div className="events-list-card">
          <div className="events-list-header">
            <h2>Recent events</h2>

            <span className="events-count">{displayedEvents.length}</span>
          </div>

          {displayedEvents.length === 0 ? (
            <div className="events-empty">No events logged yet.</div>
          ) : (
            <div className="events-list">
              {displayedEvents.map((event) => {
                const generated = scenarioEvents.some(
                  (item) => item.id === event.id,
                );
                return (
                  <div
                    key={event.id}
                    className={`event-item event-${event.type}`}
                  >
                    <div>
                      <p className="event-type">
                        <EventIcon type={event.type} />
                        {event.type}
                        {generated && (
                          <span className="event-generated">Generated</span>
                        )}
                      </p>

                      <p className="event-time">
                        {new Date(event.timestamp).toLocaleString()}
                      </p>

                      {event.note && <p className="event-note">{event.note}</p>}
                    </div>

                    <div className="event-details">
                      {event.type === "meal" && (
                        <span>{event.carbs}g carbs</span>
                      )}

                      {event.type === "insulin" && (
                        <span>
                          {event.insulinUnits}u {event.insulinType}
                        </span>
                      )}

                      {event.type === "exercise" && (
                        <span>{event.durationMinutes} min</span>
                      )}
                      {!generated && (
                        <div className="event-actions">
                          <button
                            className="event-edit"
                            onClick={() => startEditing(event)}
                            aria-label={`Edit ${event.type} event`}
                          >
                            Edit
                          </button>
                          <button
                            className="event-delete"
                            onClick={() => {
                              setEvents((current) =>
                                current.filter((item) => item.id !== event.id),
                              );
                              if (editingId === event.id) resetForm();
                            }}
                            aria-label={`Delete ${event.type} event`}
                          >
                            Delete
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default EventsPage;
