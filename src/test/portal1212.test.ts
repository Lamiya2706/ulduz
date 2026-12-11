import { describe, expect, it } from "vitest";
import { portal1212Message } from "@shared/tg-core";
import { PORTAL1212_CONTENT } from "@/content/portal1212";
import { bakuToday, daysToPortal, lifePathOf, portalPromoOn } from "@/lib/portal1212";

const birth = { fullName: "Leyla Məmmədova", date: "1994-07-16", time: "09:30", lat: 40.4, lon: 49.87, tz: "Asia/Baku", place: "Bakı" };

describe("12.12 campaign", () => {
  it("dates follow Baku time", () => {
    expect(bakuToday(new Date("2026-12-11T20:30:00Z"))).toBe("2026-12-12"); // 00:30 in Baku
    expect(daysToPortal(new Date("2026-12-11T10:00:00Z"))).toBe(1);
    expect(daysToPortal(new Date("2026-12-11T20:30:00Z"))).toBe(0);
    expect(portalPromoOn(new Date("2026-12-12T19:59:00Z"))).toBe(true);
    expect(portalPromoOn(new Date("2026-12-12T20:01:00Z"))).toBe(false); // 13 Dec in Baku
    expect(portalPromoOn(new Date("2026-12-01T12:00:00Z"))).toBe(false);
  });
  it("life path", () => {
    expect(lifePathOf("1994-07-16")).toBe(1); // 7 + 7 + 23→5 = 19 → 1
    expect(lifePathOf("")).toBeNull();
  });
  it("has every text in every language", () => {
    for (const c of Object.values(PORTAL1212_CONTENT)) {
      expect(c.steps).toHaveLength(7);
      expect(c.prompts).toHaveLength(12);
      for (const n of [1, 2, 3, 4, 5, 6, 7, 8, 9, 11, 22, 33]) expect(c.lifePath[n]?.focus).toBeTruthy();
    }
  });
  it("bot note", () => {
    for (const lang of ["az", "en", "ru"] as const) {
      const m = portal1212Message(lang, birth);
      expect(m).toContain("12.12");
      expect(m).toContain(PORTAL1212_CONTENT[lang].lifePath[1].focus);
      expect(m.length).toBeLessThan(1500);
    }
  });
});
