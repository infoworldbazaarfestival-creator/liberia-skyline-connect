import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";

// Orange Money calls this when a payment changes. The body is never trusted on its own:
// the notif_token must match the one Orange gave us, then the status is re-fetched from Orange.
export const Route = createFileRoute("/api/public/orange-money/notify")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const id = z.string().uuid().safeParse(new URL(request.url).searchParams.get("id"));
        const body = z.object({ notif_token: z.string() }).passthrough().safeParse(await request.json().catch(() => null));
        if (!id.success || !body.success) return new Response("Bad request", { status: 400 });
        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
        const { data: p } = await supabaseAdmin.from("payments").select("notif_token").eq("id", id.data).maybeSingle();
        if (!p?.notif_token || p.notif_token !== body.data.notif_token) return new Response("Unauthorized", { status: 401 });
        const { verifyPayment } = await import("@/lib/payments.server");
        await verifyPayment(id.data);
        return new Response("ok");
      },
    },
  },
});
