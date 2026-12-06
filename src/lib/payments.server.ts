import { supabaseAdmin } from "@/integrations/supabase/client.server";
import { fetchTransactionStatus } from "./orange.server";
import { notifyOwner, orderMessage } from "./telegram.server";

const FINAL = ["SUCCESS", "FAILED", "EXPIRED"];

/** Re-checks a pending payment with Orange and stores the verified result. */
export async function verifyPayment(id: string) {
  const { data: p } = await supabaseAdmin.from("payments").select("*").eq("id", id).maybeSingle();
  if (!p) return null;
  if (!FINAL.includes(p.status) && p.pay_token) {
    const r = await fetchTransactionStatus({ orderId: p.id, amount: p.amount, payToken: p.pay_token });
    if (r && r.status !== p.status) {
      const { data: u } = await supabaseAdmin.from("payments").update({ status: r.status, txn_id: r.txnId ?? p.txn_id, updated_at: new Date().toISOString() }).eq("id", id).select("*").single();
      if (u && FINAL.includes(u.status)) {
        await notifyOwner(orderMessage(u, u.status === "SUCCESS" ? "✅ Payment confirmed" : "❌ Payment " + u.status.toLowerCase()));
      }
      return u ?? p;
    }
  }
  return p;
}
