import { describe, expect, it } from "vitest";
import { createStubProvider, SubmitVideoSchema } from "../src/08-video-generator/index.js";

describe("SubmitVideoSchema", () => {
  it("rejects empty prompt", () => {
    expect(SubmitVideoSchema.safeParse({ prompt: "" }).success).toBe(false);
  });
  it("defaults aspectRatio to 9:16", () => {
    const r = SubmitVideoSchema.parse({ prompt: "a cute cat" });
    expect(r.aspectRatio).toBe("9:16");
  });
  it("rejects durationSec > 120", () => {
    expect(SubmitVideoSchema.safeParse({ prompt: "x", durationSec: 200 }).success).toBe(false);
  });
});

describe("stubProvider", () => {
  it("submits and polls deterministically", async () => {
    const p = createStubProvider();
    const { externalTaskId } = await p.submit({ prompt: "test" });
    const first = await p.poll(externalTaskId);
    expect(first.state).toBe("running");
    // Force time advance via polling unknown id.
    const unknown = await p.poll("nope");
    expect(unknown.state).toBe("failed");
  });

  it("eventually succeeds with output url", async () => {
    const p = createStubProvider();
    const { externalTaskId } = await p.submit({ prompt: "test" });
    await new Promise((r) => setTimeout(r, 2100));
    const final = await p.poll(externalTaskId);
    expect(final.state).toBe("succeeded");
    expect(final.outputs?.[0]?.url).toContain(externalTaskId);
  });
});
