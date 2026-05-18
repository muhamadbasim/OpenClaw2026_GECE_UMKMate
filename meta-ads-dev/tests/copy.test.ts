import { describe, expect, it } from "vitest";
import { generateVariants, scoreCopy } from "../src/06-copywriting-lab/rubric.js";

describe("scoreCopy", () => {
  it("flags missing headline + cta", () => {
    const s = scoreCopy({ primaryText: "Banyak manfaat untuk semua orang yang ingin coba" });
    expect(s.issues).toContain("headline_missing_or_too_short");
    expect(s.issues).toContain("cta_missing");
    expect(s.totalScore).toBeLessThan(0.6);
  });

  it("rewards verb-leading CTAs", () => {
    const verb = scoreCopy({
      headline: "Hemat waktu setiap hari",
      primaryText: "Jadwalkan tugasmu otomatis dan fokus ke yang penting saja.",
      callToAction: "Coba sekarang",
    });
    const noun = scoreCopy({
      headline: "Hemat waktu setiap hari",
      primaryText: "Jadwalkan tugasmu otomatis dan fokus ke yang penting saja.",
      callToAction: "Sebuah produk",
    });
    expect(verb.callToAction).toBeGreaterThan(noun.callToAction);
  });

  it("penalizes overlong headlines", () => {
    const long = "x".repeat(200);
    const s = scoreCopy({ headline: long, primaryText: "ok ok ok ok ok ok ok ok ok", callToAction: "Coba" });
    expect(s.issues.some((i) => i.startsWith("headline_too_long"))).toBe(true);
    expect(s.conciseness).toBeLessThan(1);
  });
});

describe("generateVariants", () => {
  it("produces N drafts with non-empty fields", () => {
    const drafts = generateVariants(
      {
        productName: "Kopi Sruput",
        audience: "freelancer",
        valueProps: ["bangun pagi tanpa drama", "biji kopi kualitas premium", "harga teman"],
      },
      3,
    );
    expect(drafts).toHaveLength(3);
    for (const d of drafts) {
      expect(d.headline).toBeTruthy();
      expect(d.primaryText).toBeTruthy();
      expect(d.callToAction).toBeTruthy();
    }
  });

  it("handles missing valueProps gracefully", () => {
    const drafts = generateVariants({ productName: "X", audience: "Y", valueProps: ["solo prop"] });
    expect(drafts.every((d) => d.headline && d.primaryText)).toBe(true);
  });
});
