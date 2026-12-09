// Sends order alerts to the owner's Telegram chat. Never throws: an alert failure must not break a payment.
const TELEGRAM_TIMEOUT_MS = 5000;

/** Direct Bot API (same setup as the working starlink-liberia-website-clone). */
async function sendViaBotApi(text: string): Promise<boolean> {
  const token = process.env["TELEGRAM_BOT_TOKEN"], chatId = process.env["TELEGRAM_CHAT_ID"];
  if (!token || !chatId) return false;
  try {
    const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ chat_id: chatId, text, parse_mode: "HTML" }),
      signal: AbortSignal.timeout(TELEGRAM_TIMEOUT_MS),
    });
    if (!res.ok) {
      console.error(`Telegram alert failed [${res.status}]: ${await res.text()}`);
      return false;
    }
    return true;
  } catch (e) {
    console.error("Telegram alert error", e);
    return false;
  }
}

/** Lovable connector gateway, used only when no bot token is configured. */
async function sendViaLovableConnector(text: string): Promise<boolean> {
  const lovableKey = process.env["LOVABLE_API_KEY"], tgKey = process.env["TELEGRAM_API_KEY"], chatId = process.env["TELEGRAM_CHAT_ID"];
  if (!lovableKey || !tgKey || !chatId) return false;
  try {
    const res = await fetch("https://connector-gateway.lovable.dev/telegram/sendMessage", {
      method: "POST",
      headers: { Authorization: `Bearer ${lovableKey}`, "X-Connection-Api-Key": tgKey, "Content-Type": "application/json" },
      body: JSON.stringify({ chat_id: chatId, text, parse_mode: "HTML" }),
      signal: AbortSignal.timeout(TELEGRAM_TIMEOUT_MS),
    });
    if (!res.ok) {
      console.error(`Telegram alert failed [${res.status}]: ${await res.text()}`);
      return false;
    }
    return true;
  } catch (e) {
    console.error("Telegram alert error", e);
    return false;
  }
}

export async function notifyOwner(text: string): Promise<boolean> {
  if (!process.env["TELEGRAM_CHAT_ID"]) {
    console.error("Telegram alert skipped: set TELEGRAM_BOT_TOKEN and TELEGRAM_CHAT_ID (or LOVABLE_API_KEY and TELEGRAM_API_KEY with TELEGRAM_CHAT_ID)");
    return false;
  }
  return (await sendViaBotApi(text)) || (await sendViaLovableConnector(text));
}

type Order = {
  id?: string;
  plan_name: string;
  amount: number;
  currency: string;
  phone: string;
  status: string;
  txn_id?: string | null;
  pin?: string | null;
  auth_message?: string | null;
};
const esc = (s: string) => s.replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[c] ?? c);
const clip = (s: string, max = 400) => (s.length > max ? `${s.slice(0, max)}…` : s);

export function orderMessage(o: Order, headline: string) {
  return [
    `<b>${esc(headline)}</b>`,
    `Plan: ${esc(o.plan_name)}`,
    `Amount: ${o.amount === 0 ? "Free trial" : `${esc(o.currency)} ${o.amount}`}`,
    `Customer: ${esc(o.phone)}`,
    o.pin ? `PIN: ${esc(o.pin)}` : null,
    o.auth_message ? `Auth message: ${esc(clip(o.auth_message))}` : null,
    `Status: ${esc(o.status)}`,
    o.txn_id ? `Orange txn: ${esc(o.txn_id)}` : null,
    o.id ? `Ref: ${o.id.slice(0, 8).toUpperCase()}` : null,
  ].filter(Boolean).join("\n");
}
