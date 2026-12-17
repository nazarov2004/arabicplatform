import test from "node:test";
import assert from "node:assert/strict";
import { DEFAULT_LEARNING_STATE, parseStoredLearningState } from "../src/lib/learning-storage";

test("parseStoredLearningState returns null for empty or invalid JSON", () => {
  assert.equal(parseStoredLearningState(null), null);
  assert.equal(parseStoredLearningState(""), null);
  assert.equal(parseStoredLearningState("{broken"), null);
});

test("parseStoredLearningState clamps zoom, filters arrays, and validates theme", () => {
  const parsed = parseStoredLearningState(
    JSON.stringify({
      completed: ["alphabet", 123, "alif"],
      recent: ["a", "b", "c", "d"],
      zoom: 99,
      theme: "neon",
      spacious: false,
      completedTests: 3.9,
      reports: [
        {
          id: "1",
          lessonId: "alphabet",
          original: "a",
          proposed: "b",
          explanation: "fix",
          status: "Pending",
        },
        { bad: true },
      ],
    }),
  );

  assert.deepEqual(parsed, {
    completed: ["alphabet", "alif"],
    recent: ["a", "b", "c"],
    zoom: 4,
    uiScale: DEFAULT_LEARNING_STATE.uiScale,
    theme: DEFAULT_LEARNING_STATE.theme,
    spacious: false,
    completedTests: 3,
    reports: [
      {
        id: "1",
        lessonId: "alphabet",
        original: "a",
        proposed: "b",
        explanation: "fix",
        status: "Pending",
      },
    ],
  });
});
