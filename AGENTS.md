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

## Project rules
- Admin (/admin) uses one shared password (PBKDF2 hash in public.admin_credentials, set on first access) + encrypted cookie session (SESSION_SECRET); no user accounts. Why: single shop owner, no sign-up needed.
- All admin writes go through server functions in src/lib/admin.functions.ts that call requireAdmin() and use supabaseAdmin; public reads use anon RLS (active products, store_settings). Why: tables have no write policies.
- Uploaded product photos go to private bucket product-images, stored as 10-year signed URLs. Why: workspace blocks public buckets.
- Render catalog and admin mastheads through BrandHeader with CDN asset pointers and an uncropped fixed aspect ratio. Why: keeps the full brand artwork visible across screen sizes.
- Keep footer WebGL in a dynamically imported browser-only scene, loaded near the viewport and paused offscreen; resolve its colors from CSS tokens. Why: preserves SSR safety, catalog loading speed, and theme consistency.
