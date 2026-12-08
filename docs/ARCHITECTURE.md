# The Creative Page Studio — architecture

The app is named "The Creative Page Studio" and uses The Creative Page brand palette (tokens in `src/styles.css`).

## Stack

- TanStack Start (React 19, file-based routes, SSR) with Tailwind CSS v4 and shadcn components.
- Lovable Cloud: Postgres database with row-level security, and a private storage bucket.
- Lovable Auth: hosted sign-in (emailed code, Google, Lovable). User ids are plain UUIDs in `public` tables.

## Phase 1 scope (built)

Capture -> collection -> brief -> asset -> status:

| Area | Route | Notes |
| --- | --- | --- |
| Sign-in | `/` | Hosted sign-in and sign-up; redirects to `/dashboard` when signed in |
| Onboarding | inside `_studio` layout | Creates a workspace through `create_workspace` |
| Overview | `/dashboard` | Counts from saved records, recent collections, high-priority ideas, next tasks |
| Idea Bank | `/ideas` | Create, edit, archive, restore, search and filters (URL state), convert to collection |
| Collections | `/collections`, `/collections/$collectionId` | Gallery, details, brief, palette, fonts, motifs, phrases, prompts, references, deliverables, tasks |
| Pipeline | `/pipeline` | Eight stages, drag and drop plus a "Move to" menu |
| Asset Library | `/assets` | Upload, preview, links (Canva, Drive, other), tags, brand and collection associations |
| Brands & settings | `/brands` | Brand profiles, workspace name, optional sample data |
| Planned modules | `/planned` | Static list of future modules, each labeled "Planned" |

## Data model

```text
organizations 1─* organization_members (user_id, role: owner | editor)
organizations 1─* brands
organizations 1─* ideas ──(converted_collection_id)──> collections
organizations 1─* collections ──(source_idea_id, unique)──> ideas
collections   1─1 collection_briefs (colors, fonts, motifs, phrases, prompts)
collections   1─* deliverables
collections   1─* tasks
organizations 1─* assets *─* collections   (through asset_collections)
```

- Every table carries `organization_id`. Policies allow a row only when `is_org_member(organization_id)` is true; membership changes need `is_org_owner`.
- `assets.brand_id` is optional and assets link to collections through `asset_collections`, so one asset can serve several collections and brands inside a workspace. Cross-workspace sharing would need a new, explicitly authorized link table.
- `convert_idea_to_collection(_idea)` runs in one transaction, locks the idea, and returns the existing collection when one already exists (`collections.source_idea_id` is unique), so converting twice never duplicates. The collection keeps `source_idea_id`; the idea keeps `converted_collection_id`.
- Archiving an idea sets status `archived` and stamps `archived_at`; restoring clears it (`statusPatch` in `src/lib/studio.ts`).
- Designs, products and listings are separate future concepts and have no tables yet.

## Files

- Bucket `studio-assets` is private, 25 MB per file. Object paths are `<organization_id>/<uuid>/<original-file-name>`; storage policies check membership of the first path segment.
- Originals are stored unchanged. The app reads them through signed links that expire after one hour.

## Code layout

- `src/lib/studio.ts` — types, pipeline stages and pure helpers (tested).
- `src/lib/studio-data.ts` — read hooks, signed links and the `useWrite` helper.
- `src/lib/workspace.tsx` — current workspace, brand list and brand switcher state.
- `src/components/studio/` — shell, shared UI, idea and asset dialogs.
- `src/routes/_studio/` — one file per screen behind the sign-in guard.

Data is read and written from the browser with the signed-in user's token, so row-level security is the access boundary. No secrets are used in the browser; there are no external API keys in Phase 1.
