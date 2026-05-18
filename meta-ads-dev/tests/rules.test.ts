import { describe, expect, it } from "vitest";
import {
  CreateRuleSchema,
  RuleStateChangeSchema,
} from "../src/07-rules-management/index.js";
import {
  describeCondition,
  describeEvaluation,
  describeExecution,
  describeRule,
} from "../src/07-rules-management/readable.js";

describe("CreateRuleSchema", () => {
  it("requires at least one condition", () => {
    const r = CreateRuleSchema.safeParse({
      name: "stop bleeders",
      evaluationSpec: { combinator: "and", conditions: [] },
      executionSpec: { action: "pause_ad" },
    });
    expect(r.success).toBe(false);
  });

  it("defaults combinator to and", () => {
    const r = CreateRuleSchema.parse({
      name: "ctr drop",
      evaluationSpec: { conditions: [{ metric: "ctr", operator: "lt", value: 0.5 }] },
      executionSpec: { action: "pause_ad" },
    });
    expect(r.evaluationSpec.combinator).toBe("and");
    expect(r.evaluationSpec.conditions[0]?.window).toBe("last_7d");
  });
});

describe("RuleStateChangeSchema", () => {
  it("requires reason >= 3 chars", () => {
    expect(
      RuleStateChangeSchema.safeParse({ id: 1, state: "active", reason: "x" }).success,
    ).toBe(false);
  });

  it("accepts a valid transition", () => {
    const r = RuleStateChangeSchema.parse({
      id: 1,
      state: "active",
      reason: "performance verified",
      actor: "operator:basim",
    });
    expect(r.state).toBe("active");
  });
});

describe("readable rule rendering", () => {
  it("describes a single condition in Indonesian", () => {
    expect(
      describeCondition({ metric: "ctr", operator: "lt", value: 0.5, window: "last_7d" }),
    ).toContain("CTR (%) < 0.5 (7 hari terakhir)");
  });

  it("joins multiple conditions with DAN/ATAU", () => {
    const text = describeEvaluation({
      combinator: "or",
      conditions: [
        { metric: "ctr", operator: "lt", value: 0.5, window: "last_7d" },
        { metric: "spend", operator: "gt", value: 100000, window: "last_7d" },
      ],
    });
    expect(text).toContain(" ATAU ");
  });

  it("renders budget delta with percentage", () => {
    expect(describeExecution({ action: "increase_budget", budgetDeltaPct: 20 })).toContain("20%");
  });

  it("composes a full sentence", () => {
    const text = describeRule({
      name: "auto pause low ctr",
      evaluationSpec: {
        combinator: "and",
        conditions: [{ metric: "ctr", operator: "lt", value: 0.5, window: "last_7d" }],
      },
      executionSpec: { action: "pause_ad" },
    });
    expect(text).toMatch(/^Rule "auto pause low ctr": JIKA .* MAKA pause ad\./);
  });
});
