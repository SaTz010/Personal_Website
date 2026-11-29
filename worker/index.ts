import { contactTopics } from "../src/data/contact";

const recipient = "tiwarisanskar123@gmail.com";
const maxBodyBytes = 32 * 1024;

function json(status: number, body: object, headers: Record<string, string> = {}) {
  return Response.json(body, {
    status,
    headers: { "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff", ...headers },
  });
}

// Bound the stream as well as Content-Length, which callers can omit or forge.
async function readBody(request: Request): Promise<unknown> {
  if (Number(request.headers.get("Content-Length")) > maxBodyBytes) throw new RangeError();
  const reader = request.body?.getReader();
  if (!reader) throw new SyntaxError();
  const chunks: Uint8Array[] = [];
  let size = 0;
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > maxBodyBytes) {
        await reader.cancel();
        throw new RangeError();
      }
      chunks.push(value);
    }
  } finally {
    reader.releaseLock();
  }
  const bytes = new Uint8Array(size);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return JSON.parse(new TextDecoder("utf-8", { fatal: true, ignoreBOM: false }).decode(bytes));
}

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]!);
}

export async function handleContact(request: Request, env: Pick<Env, "EMAIL" | "CONTACT_RATE_LIMITER">) {
  if (request.method !== "POST") return json(405, { error: "Use POST to send a message." }, { Allow: "POST" });
  if (request.headers.get("Origin") !== new URL(request.url).origin) {
    return json(403, { error: "Please send your message from this website." });
  }
  if (request.headers.get("Content-Type")?.split(";")[0].trim().toLowerCase() !== "application/json") {
    return json(415, { error: "Expected a JSON message." });
  }
  try {
    // Anonymous form: coarse per-IP limit. Counters are approximate per Cloudflare location.
    const key = `contact:${request.headers.get("CF-Connecting-IP") || "local"}`;
    if (!(await env.CONTACT_RATE_LIMITER.limit({ key })).success) {
      return json(429, { error: "Too many messages. Please wait a minute and try again." }, { "Retry-After": "60" });
    }
  } catch {
    return json(503, { error: "Messaging is temporarily unavailable. Please email me directly." });
  }

  let body: unknown;
  try {
    body = await readBody(request);
  } catch (error) {
    return json(error instanceof RangeError ? 413 : 400, { error: "Please check your message and try again." });
  }
  if (!body || typeof body !== "object" || Array.isArray(body)) return json(400, { error: "Invalid message." });
  const fields = body as Record<string, unknown>;
  const name = typeof fields.name === "string" ? fields.name.trim() : "";
  const email = typeof fields.email === "string" ? fields.email.trim() : "";
  const message = typeof fields.message === "string" ? fields.message.trim() : "";
  const topic = contactTopics.find((item) => item.value === fields.category);
  /* eslint-disable no-control-regex -- Reject control characters supplied by visitors. */
  if (!topic || !name || name.length > 100 || /[\u0000-\u001f\u007f]/.test(name) ||
    !email || email.length > 254 || /[\s\u0000-\u001f\u007f]/.test(email) || !/^[^@<>]+@[^@<>]+\.[^@<>]+$/.test(email) ||
    !message || message.length > 5000 || /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/.test(message) ||
    (fields.website !== undefined && fields.website !== "")) {
    return json(400, { error: "Please check your topic, name, email and message." });
  }
  /* eslint-enable no-control-regex */
  try {
    // Fixed sender and verified destination: visitors cannot turn this into an email relay.
    await env.EMAIL.send({
      to: recipient,
      from: { email: "contact@sanskart.com.np", name: "Sanskar's portfolio" },
      replyTo: { email, name },
      subject: `[Portfolio / ${topic.label}] ${name}`,
      text: `Topic: ${topic.label}\nFrom: ${name} <${email}>\n\n${message}`,
      html: `<h2>${escapeHtml(topic.label)}</h2><p>From: ${escapeHtml(name)} &lt;${escapeHtml(email)}&gt;</p><div style="white-space:pre-wrap">${escapeHtml(message)}</div>`,
    });
    return json(200, { success: true });
  } catch {
    // Do not log visitor content, email addresses or provider exceptions containing PII.
    console.error("contact_email_send_failed");
    return json(502, { error: "We couldn't confirm delivery. Please try again or email me directly." });
  }
}

export default {
  async fetch(request: Request, env: Env) {
    const path = new URL(request.url).pathname;
    if (path === "/api/contact") return handleContact(request, env);
    if (path === "/api" || path.startsWith("/api/")) return json(404, { error: "Not found." });
    return env.ASSETS.fetch(request);
  },
} satisfies ExportedHandler<Env>;
