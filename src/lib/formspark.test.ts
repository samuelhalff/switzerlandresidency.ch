import { afterEach, expect, it, vi } from "vitest";
import { submitToFormspark } from "./formspark";

afterEach(() => vi.unstubAllGlobals());

it.each(["contact", "adviser"])("accepts a direct receipt after a failed %s enquiry", async (form_type) => {
  const request = vi.fn()
    .mockResolvedValueOnce(new Response("<html>login</html>"))
    .mockResolvedValueOnce(new Response("{}"));
  vi.stubGlobal("fetch", request);
  await expect(submitToFormspark("fixture", { form_type })).rejects.toThrow();
  await expect(submitToFormspark("fixture", { form_type })).resolves.toBeUndefined();
  expect(request).toHaveBeenCalledTimes(2);
  expect(request.mock.calls[0][1].redirect).toBe("error");
});

it("rejects malformed, refused and redirected receipts", async () => {
  for (const response of [
    new Response("{"), new Response("null"), new Response("[]"),
    new Response("{}", { status: 403 }),
    Object.defineProperty(new Response("{}"), "redirected", { value: true }),
  ]) {
    vi.stubGlobal("fetch", async () => response);
    await expect(submitToFormspark("fixture", {})).rejects.toThrow();
  }
});
