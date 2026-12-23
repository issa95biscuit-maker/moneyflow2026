import { makeHandler } from "../functions/newsletter/handler.ts";
const O = "https://moneyflow2026.com";
const eq = (a: unknown, b: unknown) => { if (a !== b) throw new Error(`${a} != ${b}`); };
let calls: [string, Record<string, unknown>][] = [];
let ret: unknown = "ok";
const h = makeHandler((f, a) => { calls.push([f, a]); if (ret === "boom") throw new Error("x"); return Promise.resolve(ret); }, "s", [O]);
const go = (b: unknown, origin = O) => { calls = []; return h(new Request("http://x", { method: "POST", headers: { origin, "x-forwarded-for": "1.2.3.4, 9.9.9.9" }, body: typeof b === "string" ? b : JSON.stringify(b) })); };
const good = { action: "subscribe", email: " Test@Exemple.FR ", consent: true, source: "/" };
Deno.test("inscription valide", async () => { ret = "ok"; eq((await go(good)).status, 200); eq(calls[0][1].p_email, "test@exemple.fr"); eq(String(calls[0][1].p_ip_hash).includes("1.2.3.4"), false); });
Deno.test("refus", async () => {
  for (const [b, s] of [[{ ...good, email: "abc" }, 400], [{ ...good, consent: false }, 400], ["{", 400], ["null", 400], [{ action: "unsubscribe", token: "x" }, 400], ["x".repeat(3000), 413]] as [unknown, number][]) { eq((await go(b)).status, s); eq(calls.length, 0); }
  eq((await go(good, "https://pirate.test")).status, 403); eq(calls.length, 0);
});
Deno.test("robot ignoré", async () => { eq((await go({ ...good, website: "x" })).status, 200); eq(calls.length, 0); });
Deno.test("limite et panne", async () => { ret = "rate"; eq((await go(good)).status, 429); ret = "boom"; eq((await go(good)).status, 500); ret = "ok"; });
