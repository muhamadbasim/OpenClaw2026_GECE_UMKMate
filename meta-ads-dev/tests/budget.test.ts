import { describe, expect, it } from "vitest";
import { BudgetChangeRequestSchema } from "../src/04-budget-control/index.js";

describe("BudgetChangeRequestSchema", () => {
  it("requires reason length >= 3", () => {
    const result = BudgetChangeRequestSchema.safeParse({
      campaignId: "123",
      newBudgetMinor: 50_000,
      reason: "a",
    });
    expect(result.success).toBe(false);
  });

  it("rejects zero/negative budgets", () => {
    expect(
      BudgetChangeRequestSchema.safeParse({
        campaignId: "123",
        newBudgetMinor: 0,
        reason: "test reason",
      }).success,
    ).toBe(false);
    expect(
      BudgetChangeRequestSchema.safeParse({
        campaignId: "123",
        newBudgetMinor: -100,
        reason: "test reason",
      }).success,
    ).toBe(false);
  });

  it("defaults budgetType to daily_budget", () => {
    const r = BudgetChangeRequestSchema.parse({
      campaignId: "123",
      newBudgetMinor: 50_000,
      reason: "scale up after CTR improvement",
    });
    expect(r.budgetType).toBe("daily_budget");
    expect(r.force).toBe(false);
    expect(r.actor).toBe("operator:unknown");
  });

  it("accepts lifetime_budget when supplied", () => {
    const r = BudgetChangeRequestSchema.parse({
      campaignId: "123",
      adsetId: "456",
      newBudgetMinor: 1_000_000,
      budgetType: "lifetime_budget",
      reason: "promo period set lifetime budget",
      actor: "operator:basim",
    });
    expect(r.budgetType).toBe("lifetime_budget");
    expect(r.actor).toBe("operator:basim");
  });
});
