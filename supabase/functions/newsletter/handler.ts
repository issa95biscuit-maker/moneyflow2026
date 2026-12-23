export type Rpc = (fn: string, args: Record<string, unknown>) => Promise<unknown>;

const EMAIL = /^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>".]{2,}$/;
const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

async function sha256(text: string) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return Array.from(new Uint8Array(buf), (b) => b.toString(16).padStart(2, "0")).join("");
}

export function makeHandler(rpc: Rpc, salt: string, origins: string[]) {
  return async (req: Request): Promise<Response> => {
    const origin = req.headers.get("origin") ?? "";
    const headers: Record<string, string> = { "Content-Type": "application/json", "Vary": "Origin" };
    if (origins.includes(origin)) {
      headers["Access-Control-Allow-Origin"] = origin;
      headers["Access-Control-Allow-Headers"] = "content-type";
      headers["Access-Control-Allow-Methods"] = "POST";
    }
    const send = (status: number, body: unknown) => new Response(JSON.stringify(body), { status, headers });

    if (req.method === "OPTIONS") return new Response(null, { status: 204, headers });
    if (req.method !== "POST") return send(405, { error: "method" });
    if (!origins.includes(origin)) return send(403, { error: "origin" });

    let b: Record<string, unknown>;
    try {
      const raw = await req.text();
      if (raw.length > 2000) return send(413, { error: "size" });
      b = JSON.parse(raw);
      if (!b || typeof b !== "object") throw 0;
    } catch {
      return send(400, { error: "json" });
    }

    try {
      if (b.action === "unsubscribe") {
        if (typeof b.token !== "string" || !UUID.test(b.token)) return send(400, { error: "token" });
        await rpc("moneyflow_unsubscribe", { p_token: b.token });
        return send(200, { ok: true });
      }
      if (b.action !== "subscribe") return send(400, { error: "action" });
      if (b.website) return send(200, { ok: true }); // champ piège rempli = robot
      const email = typeof b.email === "string" ? b.email.trim().toLowerCase() : "";
      if (email.length > 254 || !EMAIL.test(email)) return send(400, { error: "email" });
      if (b.consent !== true) return send(400, { error: "consent" });
      const ip = (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || "inconnue";
      const result = await rpc("moneyflow_subscribe", {
        p_email: email,
        p_source: typeof b.source === "string" ? b.source.slice(0, 120) : null,
        p_ip_hash: await sha256(salt + ip),
      });
      if (result === "rate") return send(429, { error: "rate" });
      return send(200, { ok: true }); // même réponse si déjà inscrit : on ne révèle rien
    } catch (e) {
      console.error("newsletter", e instanceof Error ? e.message : "erreur");
      return send(500, { error: "server" });
    }
  };
}
