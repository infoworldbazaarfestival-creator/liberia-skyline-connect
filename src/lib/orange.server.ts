// Orange Money Web Payment API client. Server-only.
const cfg = () => {
  const e = process.env;
  const clientId = e["ORANGE_CLIENT_ID"], clientSecret = e["ORANGE_CLIENT_SECRET"], merchantKey = e["ORANGE_MERCHANT_KEY"];
  if (!clientId || !clientSecret || !merchantKey) throw new Error("Orange Money is not configured");
  return {
    clientId, clientSecret, merchantKey,
    baseUrl: (e["ORANGE_WEBPAY_URL"] ?? "https://api.orange.com/orange-money-webpay/dev/v1").replace(/\/$/, ""),
    currency: e["ORANGE_CURRENCY"] ?? "OUV",
  };
};

async function token() {
  const c = cfg();
  const res = await fetch("https://api.orange.com/oauth/v3/token", {
    method: "POST",
    headers: { Authorization: `Basic ${btoa(`${c.clientId}:${c.clientSecret}`)}`, "Content-Type": "application/x-www-form-urlencoded", Accept: "application/json" },
    body: "grant_type=client_credentials",
  });
  if (!res.ok) { console.error("Orange token failed", res.status, await res.text()); throw new Error("Payment provider unavailable"); }
  return ((await res.json()) as { access_token: string }).access_token;
}

export const orangeCurrency = () => cfg().currency;

export async function createWebPayment(p: { orderId: string; amount: number; returnUrl: string; cancelUrl: string; notifUrl: string; reference: string }) {
  const c = cfg();
  const res = await fetch(`${c.baseUrl}/webpayment`, {
    method: "POST",
    headers: { Authorization: `Bearer ${await token()}`, "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({ merchant_key: c.merchantKey, currency: c.currency, order_id: p.orderId, amount: p.amount, return_url: p.returnUrl, cancel_url: p.cancelUrl, notif_url: p.notifUrl, lang: "en", reference: p.reference }),
  });
  const body = (await res.json().catch(() => ({}))) as { pay_token?: string; payment_url?: string; notif_token?: string };
  if (!res.ok || !body.payment_url || !body.pay_token) { console.error("Orange webpayment failed", res.status, body); throw new Error("Could not start Orange Money payment"); }
  return { payToken: body.pay_token, paymentUrl: body.payment_url, notifToken: body.notif_token ?? null };
}

/** Asks Orange directly for the transaction's status: the only source we trust. */
export async function fetchTransactionStatus(p: { orderId: string; amount: number; payToken: string }) {
  const c = cfg();
  const res = await fetch(`${c.baseUrl}/transactionstatus`, {
    method: "POST",
    headers: { Authorization: `Bearer ${await token()}`, "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({ order_id: p.orderId, amount: p.amount, pay_token: p.payToken }),
  });
  const body = (await res.json().catch(() => ({}))) as { status?: string; txnid?: string };
  if (!res.ok || !body.status) { console.error("Orange status failed", res.status, body); return null; }
  return { status: body.status.toUpperCase(), txnId: body.txnid ?? null };
}
