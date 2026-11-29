// @vitest-environment node
import { afterEach, describe, expect, it, vi } from "vitest";
import worker, { handleContact } from "../../worker/index";

afterEach(() => vi.restoreAllMocks());

const valid = { category: "research", name: "A visitor", email: "visitor@example.com", message: "Hello <script>alert('test')</script> & thanks", website: "" };
function request(body: unknown = valid, headers: Record<string, string> = {}) {
  return new Request("https://sanskart.com.np/api/contact", {
    method: "POST", headers: { Origin: "https://sanskart.com.np", "Content-Type": "application/json", "CF-Connecting-IP": "192.0.2.1", ...headers },
    body: JSON.stringify(body),
  });
}
function bindings() {
  return {
    EMAIL: { send: vi.fn().mockResolvedValue({ messageId: "test-message" }) },
    CONTACT_RATE_LIMITER: { limit: vi.fn().mockResolvedValue({ success: true }) },
  };
}

describe("contact email endpoint", () => {
  it("awaits sending to the fixed Gmail, sets Reply-To and escapes visitor HTML", async () => {
    const env = bindings();
    let finish!: (value: unknown) => void;
    env.EMAIL.send.mockImplementation(() => new Promise((resolve) => { finish = resolve; }));
    const pending = handleContact(request({ ...valid, to: "attacker@example.com", from: "attacker@example.com" }), env);
    await vi.waitFor(() => expect(env.EMAIL.send).toHaveBeenCalledOnce());
    let settled = false;
    void pending.then(() => { settled = true; });
    await Promise.resolve();
    expect(settled).toBe(false);
    expect(env.EMAIL.send.mock.calls[0][0]).toMatchObject({
      to: "tiwarisanskar123@gmail.com", from: { email: "contact@sanskart.com.np" },
      replyTo: { email: valid.email, name: valid.name }, text: expect.stringContaining(valid.message),
      html: expect.stringContaining("&lt;script&gt;alert(&#39;test&#39;)&lt;/script&gt; &amp; thanks"),
    });
    finish({ messageId: "accepted" });
    const response = await pending;
    expect(await response.json()).toEqual({ success: true });
    expect(response.headers.get("Cache-Control")).toBe("no-store");
  });

  it.each([
    { category: "unknown" }, { name: " " }, { name: "a".repeat(101) },
    { name: "Visitor\r\nBcc: bad@example.com" }, { email: "invalid" },
    { email: "ok@example.com\r\nBcc: bad@example.com" }, { email: "a".repeat(255) },
    { message: " " }, { message: "a".repeat(5001) }, { message: "\u0000" }, { website: "spam" },
  ])("rejects invalid fields without sending: %j", async (override) => {
    const env = bindings();
    expect((await handleContact(request({ ...valid, ...override }), env)).status).toBe(400);
    expect(env.EMAIL.send).not.toHaveBeenCalled();
  });

  it("rejects oversized streams without trusting Content-Length", async () => {
    const env = bindings();
    expect((await handleContact(request({ ...valid, message: "a".repeat(33000) }), env)).status).toBe(413);
    expect(env.EMAIL.send).not.toHaveBeenCalled();
  });

  it("rejects malformed JSON and non-object payloads", async () => {
    const env = bindings();
    const malformed = new Request(request().url, { method: "POST", headers: request().headers, body: "{" });
    expect((await handleContact(malformed, env)).status).toBe(400);
    expect((await handleContact(request(null), env)).status).toBe(400);
    expect((await handleContact(request([]), env)).status).toBe(400);
    expect(env.EMAIL.send).not.toHaveBeenCalled();
  });

  it("rejects other origins, absent origins, methods and content types", async () => {
    const env = bindings();
    expect((await handleContact(request(valid, { Origin: "https://other.example" }), env)).status).toBe(403);
    const noOrigin = request(); noOrigin.headers.delete("Origin");
    expect((await handleContact(noOrigin, env)).status).toBe(403);
    const get = await handleContact(new Request(request().url), env);
    expect(get.status).toBe(405);
    expect(get.headers.get("Allow")).toBe("POST");
    expect((await handleContact(request(valid, { "Content-Type": "text/plain" }), env)).status).toBe(415);
    expect(env.EMAIL.send).not.toHaveBeenCalled();
    expect(env.CONTACT_RATE_LIMITER.limit).not.toHaveBeenCalled();
  });

  it("limits submissions and fails closed if the limiter is unavailable", async () => {
    const env = bindings();
    env.CONTACT_RATE_LIMITER.limit.mockResolvedValueOnce({ success: false });
    const response = await handleContact(request(), env);
    expect(response.status).toBe(429);
    expect(response.headers.get("Retry-After")).toBe("60");
    env.CONTACT_RATE_LIMITER.limit.mockRejectedValueOnce(new Error("unavailable"));
    expect((await handleContact(request(), env)).status).toBe(503);
    expect(env.EMAIL.send).not.toHaveBeenCalled();
  });

  it("returns an error when sending fails, without exposing provider details", async () => {
    const env = bindings();
    env.EMAIL.send.mockRejectedValue(new Error("private provider details"));
    vi.spyOn(console, "error").mockImplementation(() => {});
    const response = await handleContact(request(), env);
    expect(response.status).toBe(502);
    expect(await response.text()).not.toContain("private provider details");
    expect(console.error).toHaveBeenCalledWith("contact_email_send_failed");
  });

  it("keeps unknown API paths out of the SPA and preserves asset requests", async () => {
    const env = { ...bindings(), ASSETS: { fetch: vi.fn().mockResolvedValue(new Response("site")) } };
    const missing = await worker.fetch(new Request("https://sanskart.com.np/api/missing"), env as unknown as Env);
    expect(missing.status).toBe(404);
    expect(env.ASSETS.fetch).not.toHaveBeenCalled();
    expect(await (await worker.fetch(new Request("https://sanskart.com.np/speech-research"), env as unknown as Env)).text()).toBe("site");
  });
});
