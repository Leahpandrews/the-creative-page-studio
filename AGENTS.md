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

- All studio data access goes through the browser Cloud client with RLS (`src/lib/studio-data.ts` hooks and `useWrite`); why: workspace membership policies are the single access boundary.
- Every table row carries `organization_id`, and new tables get member-based policies via `is_org_member`; why: per-workspace isolation.
- Multi-step writes that must not duplicate (idea -> collection, workspace creation, sample data) are database functions called with `rpc`; why: atomic and idempotent.
- Storage object paths start with the organization id; why: storage policies authorize on the first path segment.
- Signed-in screens live under `src/routes/_studio/` and read data with `useQuery` in components, not loaders; why: the user's Cloud token exists only in the browser.
- Pure rules (filters, status patches, parsing) live in `src/lib/studio.ts` with tests in `src/test/`; why: keeps business rules testable.
- Future modules are shown only on `/planned`, labeled "Planned"; why: nothing unavailable may look functional.
- Use native `<select>` via `NativeSelect` for form selects; why: accessible and mobile-friendly with empty values.
