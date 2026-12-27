import { describe, expect, it } from "vitest";

import { lessons } from "@/lib/learning-content";
import { lessonDescription, lessonTitle, truncateDescription } from "@/lib/seo";

describe("lesson search metadata", () => {
  it("gives every lesson its own title", () => {
    expect(new Set(lessons.map(lessonTitle)).size).toBe(lessons.length);
  });

  it("gives every lesson its own description within the snippet length", () => {
    const descriptions = lessons.map(lessonDescription);
    expect(new Set(descriptions).size).toBe(lessons.length);
    expect(descriptions.every((text) => text.length >= 50 && text.length <= 158)).toBe(true);
  });

  it("cuts long text on a word boundary", () => {
    const result = truncateDescription("harf ".repeat(60));
    expect(result.endsWith("harf…")).toBe(true);
  });
});
