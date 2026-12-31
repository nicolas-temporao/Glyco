import { Sun, Moon, Monitor } from "lucide-react";
import { useState } from "react";
import type {
  ColorTheme,
  GlucoseUnit,
  Preferences,
} from "../types/preferences";
import { formatThreshold, mgToMmol } from "../utils/glucose";
import "../styles/settings.css";

type Props = {
  lowThreshold: number;
  highThreshold: number;
  onSave: (thresholds: { low: number; high: number }) => void;
  preferences: Preferences;
  onPreferencesChange: (preferences: Preferences) => void;
  userEventCount: number;
  onClearEvents: () => void;
};

function SettingsPage({
  lowThreshold,
  highThreshold,
  onSave,
  preferences,
  onPreferencesChange,
  userEventCount,
  onClearEvents,
}: Props) {
  const [draftLow, setDraftLow] = useState(() =>
    formatThreshold(lowThreshold, preferences.unit),
  );
  const [draftHigh, setDraftHigh] = useState(() =>
    formatThreshold(highThreshold, preferences.unit),
  );
  const [saved, setSaved] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);
  const toMmol = (value: string) =>
    preferences.unit === "mg/dL" ? mgToMmol(Number(value)) : Number(value);
  const low = toMmol(draftLow),
    high = toMmol(draftHigh);
  const invalid =
    !draftLow ||
    !draftHigh ||
    !Number.isFinite(low) ||
    !Number.isFinite(high) ||
    low < 2 ||
    high > 20 ||
    low >= high;

  const changeUnit = (unit: GlucoseUnit) => {
    setDraftLow(formatThreshold(lowThreshold, unit));
    setDraftHigh(formatThreshold(highThreshold, unit));
    setSaved(false);
    onPreferencesChange({ ...preferences, unit });
  };
  const changeTheme = (theme: ColorTheme) =>
    onPreferencesChange({ ...preferences, theme });
  const resetAll = () => {
    onSave({ low: 4, high: 10 });
    onPreferencesChange({ unit: "mmol/L", theme: "system" });
    setDraftLow("4.0");
    setDraftHigh("10.0");
    setSaved(true);
  };

  return (
    <div className="settings-container">
      <header className="settings-header">
        <h1>Settings</h1>
        <p>
          Customize how Glyco displays and classifies your synthetic glucose
          data.
        </p>
      </header>

      <section className="settings-section">
        <div className="settings-section-heading">
          <div>
            <h2>Glucose display</h2>
            <p>
              Choose the unit used throughout charts, cards, alerts, and
              insights.
            </p>
          </div>
        </div>
        <div className="settings-segmented" aria-label="Glucose unit">
          {(["mmol/L", "mg/dL"] as GlucoseUnit[]).map((unit) => (
            <button
              key={unit}
              aria-pressed={preferences.unit === unit}
              className={preferences.unit === unit ? "active" : ""}
              onClick={() => changeUnit(unit)}
            >
              {unit}
              <small>
                {unit === "mmol/L" ? "International" : "United States"}
              </small>
            </button>
          ))}
        </div>
      </section>

      <section className="settings-section">
        <div className="settings-section-heading">
          <div>
            <h2>Target range</h2>
            <p>
              Readings inside this range count toward time in range. Stored
              internally in mmol/L.
            </p>
          </div>
          <span className="settings-unit-badge">{preferences.unit}</span>
        </div>
        <div className="settings-grid">
          <label>
            Low threshold
            <input
              type="number"
              step={preferences.unit === "mg/dL" ? "1" : ".1"}
              value={draftLow}
              onChange={(event) => {
                setDraftLow(event.target.value);
                setSaved(false);
              }}
            />
            <small>Readings below this are classified as low.</small>
          </label>
          <label>
            High threshold
            <input
              type="number"
              step={preferences.unit === "mg/dL" ? "1" : ".1"}
              value={draftHigh}
              onChange={(event) => {
                setDraftHigh(event.target.value);
                setSaved(false);
              }}
            />
            <small>Readings above this are classified as high.</small>
          </label>
        </div>
        {invalid && (
          <p className="settings-error" role="alert">
            Enter a valid target range within the 2–20 mmol/L equivalent display
            bounds.
          </p>
        )}
        <div className="settings-actions">
          <button
            className="settings-save-button"
            disabled={invalid}
            onClick={() => {
              onSave({ low, high });
              setSaved(true);
            }}
          >
            Save target range
          </button>
          {saved && (
            <span className="settings-saved" role="status">
              Saved
            </span>
          )}
        </div>
      </section>

      <section className="settings-section">
        <div className="settings-section-heading">
          <div>
            <h2>Appearance</h2>
            <p>
              Use a light theme, dark theme, or follow your device preference.
            </p>
          </div>
        </div>
        <div className="settings-theme-options">
          {(["light", "dark", "system"] as ColorTheme[]).map((theme) => (
            <button
              key={theme}
              aria-pressed={preferences.theme === theme}
              className={preferences.theme === theme ? "active" : ""}
              onClick={() => changeTheme(theme)}
            >
              <span>
                {theme === "light" ? (
                  <Sun size={20} />
                ) : theme === "dark" ? (
                  <Moon size={20} />
                ) : (
                  <Monitor size={20} />
                )}
              </span>
              {theme}
            </button>
          ))}
        </div>
      </section>

      <section className="settings-section settings-danger">
        <div>
          <h2>Local demo data</h2>
          <p>
            {userEventCount} user-created event{userEventCount === 1 ? "" : "s"}{" "}
            stored in this browser. Generated scenario events are unaffected.
          </p>
        </div>
        {confirmClear ? (
          <div className="settings-confirm">
            <span>Delete all user events?</span>
            <button
              onClick={() => {
                onClearEvents();
                setConfirmClear(false);
              }}
            >
              Yes, clear events
            </button>
            <button onClick={() => setConfirmClear(false)}>Cancel</button>
          </div>
        ) : (
          <button
            className="settings-clear-button"
            disabled={userEventCount === 0}
            onClick={() => setConfirmClear(true)}
          >
            Clear user events
          </button>
        )}
      </section>

      <button className="settings-reset-all" onClick={resetAll}>
        Reset preferences to defaults
      </button>
    </div>
  );
}

export default SettingsPage;
