import { afterEach, expect, it, vi } from "vitest";
import { trackEvent } from "./analytics";

afterEach(() => vi.unstubAllGlobals());

it("never throws: a broken gtag must not turn an accepted enquiry into an error", () => {
  const gtag = vi.fn(() => {
    throw new Error("blocked");
  });
  vi.stubGlobal("window", { gtag });
  expect(() => trackEvent("generate_lead", { method: "form" })).not.toThrow();
  expect(gtag).toHaveBeenCalledWith("event", "generate_lead", { method: "form" });
});
