import { useState } from "react";
import { Moon, Sun } from "iconsax-react";

export type ThemeMode = "day" | "night";

interface DayNightToggleProps {
  mode?: ThemeMode;
  defaultMode?: ThemeMode;
  onChange?: (mode: ThemeMode) => void;
}

export default function DayNightToggle({
  mode: controlledMode,
  defaultMode = "day",
  onChange,
}: DayNightToggleProps) {
  const [uncontrolledMode, setUncontrolledMode] = useState<ThemeMode>(defaultMode);
  const mode = controlledMode ?? uncontrolledMode;

  function toggle() {
    const nextMode: ThemeMode = mode === "day" ? "night" : "day";
    if (controlledMode === undefined) {
      setUncontrolledMode(nextMode);
    }
    onChange?.(nextMode);
  }

  return (
    <button
      type="button"
      role="switch"
      aria-checked={mode === "night"}
      aria-label="Kun va tun rejimini almashtirish"
      className={`day-night-switch ${mode === "night" ? "night" : "day"}`}
      onClick={toggle}
    >
      <span className="day-night-switch__inactive day-night-switch__inactive-moon">
        <Moon />
      </span>
      <span className="day-night-switch__inactive day-night-switch__inactive-sun">
        <Sun />
      </span>
      <span className="day-night-switch__thumb">
        <span className="day-night-switch__main-icon day-night-switch__main-sun">
          <Sun />
        </span>
        <span className="day-night-switch__main-icon day-night-switch__main-moon">
          <Moon />
        </span>
      </span>
    </button>
  );
}
