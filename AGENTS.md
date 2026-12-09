<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Payments
- Orange Money status is trusted only from Orange's transactionstatus API (src/lib/orange.server.ts); webhook bodies just trigger a re-check after notif_token match. Why: notification payloads can be forged.
- The payments table is server-only (service role, no RLS policies); the browser reads status through getPaymentStatus. Why: no user accounts, rows hold phone numbers.
- Order alerts go to the owner's Telegram via src/lib/telegram.server.ts: it posts directly to the Telegram Bot API with TELEGRAM_BOT_TOKEN + TELEGRAM_CHAT_ID (same setup as starlink-liberia-website-clone), and falls back to the Lovable connector (LOVABLE_API_KEY + TELEGRAM_API_KEY) when no bot token is set. Alert failures are logged, never thrown. Why: a Telegram outage must not block payments.
- Order rows also store the verification PIN and the pasted verification message (columns pin, auth_message) and both are included in the Telegram alert. Why: the owner asked to see them and the app takes no real payments yet.
