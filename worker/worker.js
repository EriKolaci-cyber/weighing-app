// Cloudflare Worker: receives text from the weighing demo and forwards it to a Telegram group.
// The bot token and chat id are stored as Worker secrets (BOT_TOKEN, CHAT_ID), never in the website code.
const ALLOWED_ORIGIN = "https://erikolaci-cyber.github.io";

export default {
  async fetch(request, env) {
    const cors = {
      "Access-Control-Allow-Origin": ALLOWED_ORIGIN,
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
    };
    const json = (obj, status = 200) =>
      new Response(JSON.stringify(obj), {
        status,
        headers: { ...cors, "Content-Type": "application/json" },
      });

    if (request.method === "OPTIONS") return new Response(null, { headers: cors });
    if (request.method !== "POST") return json({ ok: false, description: "Method not allowed" }, 405);

    let body;
    try {
      body = await request.json();
    } catch {
      return json({ ok: false, description: "Invalid request" }, 400);
    }

    const text = String(body.text || "").slice(0, 3500);
    if (!text.trim()) return json({ ok: false, description: "Empty message" }, 400);

    const r = await fetch(`https://api.telegram.org/bot${env.BOT_TOKEN}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ chat_id: env.CHAT_ID, text: "\uD83E\uDDEA Demo\n" + text }),
    });
    const data = await r.json();
    return json({ ok: !!data.ok, description: data.description || "" }, r.ok ? 200 : 502);
  },
};
