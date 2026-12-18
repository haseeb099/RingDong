import { describe, expect, it } from "vitest";

import { defaultCallDisclosure, LIVE_CALLS_RECORDED, runtimeLocales, snapshotWithSpokenOpening, spokenCallOpening } from "./index";

describe("spoken call disclosure", () => {
  it("is on by default and names the recording while calls are recorded", () => {
    expect(LIVE_CALLS_RECORDED).toBe(true);
    expect(spokenCallOpening({ greeting: "Thanks for calling Maple.", recording: true })).toBe(
      "You're speaking with an AI assistant, and this call may be recorded. Thanks for calling Maple.",
    );
    expect(spokenCallOpening({ greeting: "Thanks for calling Maple.", recording: false })).toBe(
      "You're speaking with an AI assistant. Thanks for calling Maple.",
    );
  });

  it("uses the call's language for the default line", () => {
    expect(spokenCallOpening({ greeting: "Bonjour.", locale: "fr", recording: true })).toBe(
      `${defaultCallDisclosure("fr", { recording: true })} Bonjour.`,
    );
  });

  it("speaks the business's wording instead of the default", () => {
    expect(spokenCallOpening({
      greeting: "Hello.",
      locale: "en",
      disclosure: { enabled: true, text: "  This is an automated line. " },
      recording: true,
    })).toBe("This is an automated line. Hello.");
  });

  it("puts that same opening into the snapshot the live session quotes", () => {
    const snapshot = { greeting: "Thanks for calling Maple.", defaultLocale: "en", callDisclosure: { enabled: true } };
    expect(snapshotWithSpokenOpening(snapshot).greeting).toBe(spokenCallOpening({ ...snapshot, disclosure: snapshot.callDisclosure, recording: true }));
    expect(snapshot.greeting).toBe("Thanks for calling Maple.");
  });

  it("stays quiet only when the business turns it off", () => {
    expect(spokenCallOpening({ greeting: "Hello.", disclosure: { enabled: false, text: "Ignored." }, recording: true })).toBe("Hello.");
    expect(spokenCallOpening({ greeting: "Hello.", disclosure: { enabled: true }, recording: true })).toContain("may be recorded");
  });

  it("has a default in every caller language", () => {
    for (const locale of runtimeLocales) {
      const line = defaultCallDisclosure(locale, { recording: true });
      expect(line.length).toBeGreaterThan(10);
      expect(spokenCallOpening({ greeting: "Hi.", locale, recording: true }).startsWith(line)).toBe(true);
    }
  });
});
