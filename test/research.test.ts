import { describe, expect, it } from "vitest";
import {
  BADGE_CLASSES,
  LAST_RESEARCHED,
  marketUpdates,
  researchDateLabel,
  researchMonthLabel,
} from "@/data/research";

describe("research metadata", () => {
  it("LAST_RESEARCHED is a real ISO date that is not in the future", () => {
    expect(LAST_RESEARCHED).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    const d = new Date(`${LAST_RESEARCHED}T00:00:00Z`);
    expect(Number.isNaN(d.getTime())).toBe(false);
    expect(d.toISOString().slice(0, 10)).toBe(LAST_RESEARCHED);
    expect(d.getTime()).toBeLessThanOrEqual(Date.now() + 36 * 3600 * 1000);
  });

  it("formats labels", () => {
    expect(researchMonthLabel("2026-07-23")).toBe("July 2026");
    expect(researchMonthLabel("2026-12-01")).toBe("December 2026");
    expect(researchDateLabel("2026-12-07")).toBe("Dec 7, 2026");
  });

  it("rejects malformed dates", () => {
    expect(() => researchMonthLabel("July 2026")).toThrow();
    expect(() => researchMonthLabel("2026-13-01")).toThrow();
  });

  it("market updates: 1 to 6 cards, unique titles, known badges", () => {
    expect(marketUpdates.length).toBeGreaterThan(0);
    expect(marketUpdates.length).toBeLessThanOrEqual(6);
    expect(new Set(marketUpdates.map((u) => u.title)).size).toBe(marketUpdates.length);
    for (const u of marketUpdates) {
      expect(BADGE_CLASSES[u.badge]).toBeDefined();
      expect(u.title.trim()).not.toBe("");
      expect(u.body.trim().length).toBeGreaterThan(20);
    }
  });
});
