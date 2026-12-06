// Sends order alerts to the owner's Telegram chat. Never throws: an alert failure must not break a payment.
export async function notifyOwner(text: string) {
  const lovableKey = process.env["LOVABLE_API_KEY"], tgKey = process.env["TELEGRAM_API_KEY"], chatId = process.env["TELEGRAM_CHAT_ID"];
  if (!lovableKey || !tgKey || !chatId) { console.error("Telegram alert skipped: not configured"); return; }
  try {
    const res = await fetch("https://connector-gateway.lovable.dev/telegram/sendMessage", {
      method: "POST",
      headers: { Authorization: `Bearer ${lovableKey}`, "X-Connection-Api-Key": tgKey, "Content-Type": "application/json" },
      body: JSON.stringify({ chat_id: chatId, text, parse_mode: "HTML" }),
    });
    if (!res.ok) console.error(`Telegram alert failed [${res.status}]: ${await res.text()}`);
  } catch (e) { console.error("Telegram alert error", e); }
}

type Order = { id: string; plan_name: string; amount: number; currency: string; phone: string; status: string; txn_id?: string | null };
const esc = (s: string) => s.replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[c] ?? c);

export function orderMessage(o: Order, headline: string) {
  return [
    `<b>${esc(headline)}</b>`,
    `Plan: ${esc(o.plan_name)}`,
    `Amount: ${o.amount === 0 ? "Free trial" : `${esc(o.currency)} ${o.amount}`}`,
    `Customer: ${esc(o.phone)}`,
    `Status: ${esc(o.status)}`,
    o.txn_id ? `Orange txn: ${esc(o.txn_id)}` : null,
    `Ref: ${o.id.slice(0, 8).toUpperCase()}`,
  ].filter(Boolean).join("\n");
}
