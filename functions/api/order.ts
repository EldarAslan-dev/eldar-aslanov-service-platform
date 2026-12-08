import { validateOrder } from "../../shared/order.js";
import { isConfigured, json, type Env } from "../lib.js";
export async function onRequestPost({
  request,
  env,
}: {
  request: Request;
  env: Env;
}): Promise<Response> {
  if (!isConfigured(env)) return json({ ok: false }, 503);
  const url = new URL(request.url);
  const hosts = env
    .ALLOWED_HOSTS!.split(",")
    .map((s) => s.trim().toLowerCase());
  if (
    !hosts.includes(url.hostname) ||
    request.headers.get("origin") !== url.origin
  )
    return json({ ok: false }, 403);
  if (!request.headers.get("content-type")?.startsWith("application/json"))
    return json({ ok: false }, 415);
  const length = Number(request.headers.get("content-length") ?? 0);
  if (length > 16000) return json({ ok: false }, 413);
  let stage = "REQUEST";
  try {
    // Bounded stream read, including requests without Content-Length.
    const reader = request.body?.getReader();
    if (!reader) return json({ ok: false }, 400);
    let total = 0;
    const chunks: Uint8Array[] = [];
    while (true) {
      const r = await reader.read();
      if (r.done) break;
      total += r.value.byteLength;
      if (total > 16000) {
        await reader.cancel();
        return json({ ok: false }, 413);
      }
      chunks.push(r.value);
    }
    const bytes = new Uint8Array(total);
    let offset = 0;
    for (const c of chunks) {
      bytes.set(c, offset);
      offset += c.length;
    }
    let payload: unknown;
    try {
      payload = JSON.parse(new TextDecoder().decode(bytes));
    } catch {
      return json({ ok: false }, 400);
    }
    if (!payload || typeof payload !== "object")
      return json({ ok: false }, 400);
    const p = payload as Record<string, unknown>;
    const order = validateOrder(p.order);
    if (
      !order ||
      typeof p.token !== "string" ||
      p.token.length < 1 ||
      p.token.length > 2048
    )
      return json({ ok: false }, 400);
    stage = "TURNSTILE";
    const verify = await fetch(
      "https://challenges.cloudflare.com/turnstile/v0/siteverify",
      {
        method: "POST",
        body: new URLSearchParams({
          secret: env.TURNSTILE_SECRET_KEY!,
          response: p.token,
        }),
        signal: AbortSignal.timeout(10000),
      },
    );
    const captcha = (await verify.json()) as {
      success?: boolean;
      hostname?: string;
      action?: string;
    };
    if (
      !verify.ok ||
      !captcha.success ||
      captcha.hostname !== url.hostname ||
      captcha.action !== "order"
    )
      return json({ ok: false }, 403);
    stage = "APPS_SCRIPT_POST";
    // Google ContentService returns a one-time redirect. Follow it with GET only;
    // never forward the POST body or shared secret to a redirected origin.
    const timeout = AbortSignal.timeout(25000);
    let store = await fetch(env.APPS_SCRIPT_URL!, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ secret: env.APPS_SCRIPT_SECRET, order }),
      redirect: "manual",
      signal: timeout,
    });
    if ([301, 302, 303].includes(store.status)) {
      stage = "APPS_SCRIPT_REDIRECT";
      const location = store.headers.get("location");
      if (!location) {
        console.warn("[Orders] REDIRECT_MISSING");
        return json({ ok: false }, 502);
      }
      const target = new URL(location, env.APPS_SCRIPT_URL!);
      if (
        target.protocol !== "https:" ||
        target.hostname !== "script.googleusercontent.com" ||
        target.port ||
        target.username ||
        target.password
      ) {
        console.warn("[Orders] REDIRECT_UNEXPECTED_HOST");
        return json({ ok: false }, 502);
      }
      if (store.body) await store.body.cancel();
      store = await fetch(target, {
        method: "GET",
        redirect: "manual",
        signal: timeout,
      });
    }
    stage = "APPS_SCRIPT_RESPONSE";
    if (!store.ok) {
      console.warn("[Orders] UPSTREAM_HTTP_STATUS", store.status);
      return json({ ok: false }, 502);
    }
    let result: unknown;
    try {
      result = await store.json();
    } catch {
      console.warn("[Orders] UPSTREAM_NON_JSON");
      return json({ ok: false }, 502);
    }
    if (
      !result ||
      typeof result !== "object" ||
      !("ok" in result) ||
      result.ok !== true
    ) {
      console.warn("[Orders] APPS_SCRIPT_REJECTED");
      return json({ ok: false }, 502);
    }
    if (!("id" in result) || result.id !== order.id) {
      console.warn("[Orders] UPSTREAM_ID_MISMATCH");
      return json({ ok: false }, 502);
    }
    console.log("[Orders] STORED");
    return json({ ok: true, id: order.id, demo: false });
  } catch {
    console.error("[Orders] FAILED_AT_" + stage);
    return json({ ok: false }, 502);
  }
}
