/** Receipt clocks stay on UTC, matching how the API stores sale times. */

import { describe, expect, it } from "vitest";
import { clock } from "./dates";

describe("clock", () => {
  it("reads a naive UTC timestamp as UTC", () => {
    expect(clock("2026-11-05T08:12:00")).toBe("08:12");
  });
  it("accepts a timestamp that already ends with Z", () => {
    expect(clock("2026-11-05T15:50:00Z")).toBe("15:50");
  });
});
