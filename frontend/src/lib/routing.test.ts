/** Hash routes fall back to Today when the hash is unknown. */

import { describe, expect, it } from "vitest";
import { routeFromHash } from "./routing";

describe("routeFromHash", () => {
  it("reads a known tab", () => {
    expect(routeFromHash("#sell")).toBe("sell");
  });
  it("opens the privacy page", () => {
    expect(routeFromHash("#privacy")).toBe("privacy");
  });
  it("falls back to today", () => {
    expect(routeFromHash("#unknown")).toBe("today");
    expect(routeFromHash("")).toBe("today");
  });
});
