import { demoSnapshot } from "@lobbystack/shared";
import { describe, expect, it } from "vitest";

import { buildGeminiLiveInstructions } from "./instructions";

describe("buildGeminiLiveInstructions", () => {
  it("tells Gemini to greet with the business greeting and stay inside the snapshot", () => {
    const instructions = buildGeminiLiveInstructions({ ...demoSnapshot, greeting: "Thanks for calling Maple Family Clinic." });
    expect(instructions).toContain('greet the caller once with: "Thanks for calling Maple Family Clinic."');
    expect(instructions).toContain(demoSnapshot.displayName);
    expect(instructions).toContain("Call consult_receptionist");
    expect(instructions).not.toContain("You cannot book, change, or cancel appointments");
  });
});
