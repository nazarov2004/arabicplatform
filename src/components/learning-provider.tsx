import {
  createContext,
  useContext,
  useEffect,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";
import {
  DEFAULT_LEARNING_STATE,
  LEARNING_STORAGE_KEY,
  clampUiScale,
  parseStoredLearningState,
  uiScaleToZoom,
  type Correction,
  type PersistedLearningState,
} from "@/lib/learning-storage";

export type { Correction };

type LearningState = {
  profileName: string;
  setProfileName: (name: string) => void;
  profileGender: "female" | "male";
  setProfileGender: (gender: "female" | "male") => void;
  profileConfirmed: boolean;
  profileReady: boolean;
  confirmProfile: (name: string, gender: "female" | "male") => void;
  completed: string[];
  complete: (id: string) => void;
  recent: string[];
  openLesson: (id: string) => void;
  zoom: number;
  setZoom: (n: number) => void;
  uiScale: number;
  setUiScale: (n: number) => void;
  theme: string;
  setTheme: (t: string) => void;
  spacious: boolean;
  setSpacious: (v: boolean) => void;
  reports: Correction[];
  report: (r: Correction) => void;
  completedTests: number;
  finishTest: () => void;
};

const LearningContext = createContext<LearningState | null>(null);

export function LearningProvider({ children }: { children: ReactNode }) {
  const [profileName, setProfileName] = useState(DEFAULT_LEARNING_STATE.profileName);
  const [profileGender, setProfileGender] = useState<"female" | "male">(DEFAULT_LEARNING_STATE.profileGender);
  const [profileConfirmed, setProfileConfirmed] = useState(DEFAULT_LEARNING_STATE.profileConfirmed);
  const [completed, setCompleted] = useState<string[]>(DEFAULT_LEARNING_STATE.completed);
  const [recent, setRecent] = useState<string[]>(DEFAULT_LEARNING_STATE.recent);
  const [zoom, setZoom] = useState<number>(DEFAULT_LEARNING_STATE.zoom);
  const [uiScale, setUiScale] = useState<number>(DEFAULT_LEARNING_STATE.uiScale);
  const [theme, setTheme] = useState<string>(DEFAULT_LEARNING_STATE.theme);
  const [spacious, setSpacious] = useState<boolean>(DEFAULT_LEARNING_STATE.spacious);
  const [reports, setReports] = useState<Correction[]>(DEFAULT_LEARNING_STATE.reports);
  const [completedTests, setCompletedTests] = useState<number>(
    DEFAULT_LEARNING_STATE.completedTests,
  );
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    const stored = parseStoredLearningState(window.localStorage.getItem(LEARNING_STORAGE_KEY));
    if (stored) {
      setProfileName(stored.profileName);
      setProfileGender(stored.profileGender);
      setProfileConfirmed(stored.profileConfirmed);
      setCompleted(stored.completed);
      setRecent(stored.recent);
      setZoom(stored.zoom);
      setUiScale(stored.uiScale);
      setTheme(stored.theme);
      setSpacious(stored.spacious);
      setReports(stored.reports);
      setCompletedTests(stored.completedTests);
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    const payload: PersistedLearningState = {
      profileName,
      profileGender,
      profileConfirmed,
      completed,
      recent,
      zoom,
      uiScale,
      theme,
      spacious,
      reports,
      completedTests,
    };
    try {
      window.localStorage.setItem(LEARNING_STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage quota or privacy mode errors
    }
  }, [hydrated, profileName, profileGender, profileConfirmed, completed, recent, zoom, uiScale, theme, spacious, reports, completedTests]);

  return (
    <LearningContext.Provider
      value={{
        profileName,
        setProfileName: (name) => setProfileName(name.slice(0, 40)),
        profileGender,
        setProfileGender,
        profileConfirmed,
        profileReady: hydrated,
        confirmProfile: (name, gender) => {
          const normalizedName = name.trim().slice(0, 40);
          if (!normalizedName) return;
          setProfileName(normalizedName);
          setProfileGender(gender);
          setProfileConfirmed(true);
        },
        completed,
        complete: (id) => setCompleted((v) => (v.includes(id) ? v : [...v, id])),
        recent,
        openLesson: (id) => setRecent((v) => [id, ...v.filter((x) => x !== id)].slice(0, 3)),
        zoom,
        setZoom,
        uiScale,
        setUiScale,
        theme,
        setTheme,
        spacious,
        setSpacious,
        reports,
        report: (r) => setReports((v) => [...v, r]),
        completedTests,
        finishTest: () => setCompletedTests((v) => v + 1),
      }}
    >
      <div
        data-theme={theme}
        style={
          {
            "--ui-zoom": uiScaleToZoom(uiScale),
            "--ui-zoom-inv": 1 / uiScaleToZoom(uiScale),
          } as CSSProperties
        }
      >
        {children}
      </div>
    </LearningContext.Provider>
  );
}

export function useLearning() {
  const value = useContext(LearningContext);
  if (!value) throw new Error("LearningProvider is required");
  return value;
}
