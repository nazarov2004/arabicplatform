export type Correction = {
  id: string;
  lessonId: string;
  original: string;
  proposed: string;
  explanation: string;
  status: "Pending";
};

export type PersistedLearningState = {
  profileName: string;
  profileGender: "female" | "male";
  profileConfirmed: boolean;
  completed: string[];
  recent: string[];
  zoom: number;
  uiScale: number;
  theme: string;
  spacious: boolean;
  reports: Correction[];
  completedTests: number;
};

export const LEARNING_STORAGE_KEY = "muallimi-soniy-state-v1";

export const DEFAULT_LEARNING_STATE: PersistedLearningState = {
  profileName: "",
  profileGender: "female",
  profileConfirmed: false,
  completed: [],
  recent: [],
  zoom: 1,
  uiScale: 0,
  theme: "light",
  spacious: true,
  reports: [],
  completedTests: 0,
};

export const MIN_UI_SCALE = 0;
export const MAX_UI_SCALE = 4;

export function clampUiScale(value: number) {
  if (!Number.isFinite(value)) return DEFAULT_LEARNING_STATE.uiScale;
  return Math.max(MIN_UI_SCALE, Math.min(MAX_UI_SCALE, Math.round(value)));
}

// Discrete UI scale levels mapped to a proportional zoom factor.
// The smallest level is 100% (original size) — text can only grow from there,
// kept within a narrow band so the layout never overflows or collapses.
export const UI_SCALE_ZOOM = [1, 1.1, 1.2, 1.3, 1.4] as const;

export function uiScaleToZoom(level: number) {
  return UI_SCALE_ZOOM[clampUiScale(level)] ?? 1;
}

export function uiScaleToPercent(level: number) {
  return Math.round(uiScaleToZoom(level) * 100);
}

function isValidCorrection(item: unknown): item is Correction {
  if (!item || typeof item !== "object") return false;
  const candidate = item as Record<string, unknown>;
  return (
    typeof candidate["id"] === "string" &&
    typeof candidate["lessonId"] === "string" &&
    typeof candidate["original"] === "string" &&
    typeof candidate["proposed"] === "string" &&
    typeof candidate["explanation"] === "string" &&
    candidate["status"] === "Pending"
  );
}

export function parseStoredLearningState(raw: string | null): PersistedLearningState | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    if (!parsed || typeof parsed !== "object") return null;
    return {
      profileName: typeof parsed["profileName"] === "string" ? parsed["profileName"].slice(0, 40) : DEFAULT_LEARNING_STATE.profileName,
      profileGender: parsed["profileGender"] === "male" ? "male" : "female",
      profileConfirmed: parsed["profileConfirmed"] === true,
      completed: Array.isArray(parsed["completed"])
        ? parsed["completed"].filter((x): x is string => typeof x === "string")
        : DEFAULT_LEARNING_STATE.completed,
      recent: Array.isArray(parsed["recent"])
        ? parsed["recent"].filter((x): x is string => typeof x === "string").slice(0, 3)
        : DEFAULT_LEARNING_STATE.recent,
      zoom:
        typeof parsed["zoom"] === "number" && Number.isFinite(parsed["zoom"])
          ? Math.max(0, Math.min(4, Math.round(parsed["zoom"])))
          : DEFAULT_LEARNING_STATE.zoom,
      uiScale:
        typeof parsed["uiScale"] === "number" && Number.isFinite(parsed["uiScale"])
          ? clampUiScale(parsed["uiScale"])
          : DEFAULT_LEARNING_STATE.uiScale,
      theme:
        parsed["theme"] === "light" || parsed["theme"] === "dark" || parsed["theme"] === "system"
          ? parsed["theme"]
          : DEFAULT_LEARNING_STATE.theme,
      spacious:
        typeof parsed["spacious"] === "boolean"
          ? parsed["spacious"]
          : DEFAULT_LEARNING_STATE.spacious,
      reports: Array.isArray(parsed["reports"])
        ? parsed["reports"].filter(isValidCorrection)
        : DEFAULT_LEARNING_STATE.reports,
      completedTests:
        typeof parsed["completedTests"] === "number" &&
        Number.isFinite(parsed["completedTests"]) &&
        parsed["completedTests"] >= 0
          ? Math.floor(parsed["completedTests"])
          : DEFAULT_LEARNING_STATE.completedTests,
    };
  } catch {
    return null;
  }
}
