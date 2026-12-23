import { makeHandler, type Rpc } from "./handler.ts";

const url = Deno.env.get("SUPABASE_URL")!;
const key = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const origins = (Deno.env.get("ALLOWED_ORIGINS") ?? "https://moneyflow2026.com,https://www.moneyflow2026.com").split(",");

const rpc: Rpc = async (fn, args) => {
  const r = await fetch(`${url}/rest/v1/rpc/${fn}`, {
    method: "POST",
    headers: { apikey: key, Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify(args),
  });
  if (!r.ok) throw new Error(`rpc ${fn} ${r.status}`);
  return r.status === 204 ? null : await r.json();
};

Deno.serve(makeHandler(rpc, key, origins));
