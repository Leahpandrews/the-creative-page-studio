import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Plus, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { AssetCreateDialog, AssetEditDialog, AssetPreview } from "@/components/studio/asset-dialogs";
import { Chip, EmptyState, ErrorState, LoadingGrid, NativeSelect, PageHeader } from "@/components/studio/ui";
import { pageHead } from "@/lib/head";
import { useAssets, useCollections, useSignedUrls, type AssetRow } from "@/lib/studio-data";
import { errorMessage, isImage } from "@/lib/studio";
import { useWorkspace } from "@/lib/workspace";

type AssetSearch = { q?: string | undefined; type?: string | undefined; collection?: string | undefined; tag?: string | undefined };
const str = (v: unknown) => (typeof v === "string" && v ? v : undefined);

export const Route = createFileRoute("/_studio/assets")({
  validateSearch: (s: Record<string, unknown>): AssetSearch => ({ q: str(s["q"]), type: str(s["type"]), collection: str(s["collection"]), tag: str(s["tag"]) }),
  head: () => pageHead("Asset Library", "Upload and preview files, save Canva and Drive links, and organise everything by tag, brand and collection."),
  component: Assets,
});

function Assets() {
  const { org, brands, brandId } = useWorkspace();
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const assets = useAssets(org.id);
  const collections = useCollections(org.id);
  const [adding, setAdding] = useState(false);
  const [openId, setOpenId] = useState<string | null>(null);

  const setFilter = (patch: AssetSearch) => void navigate({ to: ".", search: (prev) => ({ ...prev, ...patch }), replace: true });
  const all = assets.data ?? [];
  const tags = [...new Set(all.flatMap((a) => a.tags))].sort((a, b) => a.localeCompare(b));
  const q = search.q?.trim().toLowerCase();
  const list = all.filter((a) => {
    if (brandId && a.brand_id !== brandId) return false;
    if (search.type === "image" && !isImage(a.mime_type)) return false;
    if (search.type === "file" && (a.kind !== "file" || isImage(a.mime_type))) return false;
    if (search.type === "link" && a.kind !== "link") return false;
    if (search.type === "reference" && !a.is_reference) return false;
    if (search.collection && !a.asset_collections.some((l) => l.collection_id === search.collection)) return false;
    if (search.tag && !a.tags.includes(search.tag)) return false;
    return !q || [a.title, a.file_name, a.notes, a.external_url, a.link_source, ...a.tags].filter(Boolean).join(" ").toLowerCase().includes(q);
  });
  const signed = useSignedUrls(list.map((a) => a.storage_path));
  const urlOf = (a: AssetRow) => (a.storage_path ? signed.data?.[a.storage_path] : undefined);
  const open = all.find((a) => a.id === openId) ?? null;
  const filtered = !!(search.q || search.type || search.collection || search.tag);

  return (
    <>
      <PageHeader
        eyebrow="Organise"
        title="Asset Library"
        description="Original files and saved links, private to your workspace. Open any item to edit its details or attach it to collections."
        actions={
          <Button onClick={() => setAdding(true)}>
            <Plus className="size-4" aria-hidden /> Add asset
          </Button>
        }
      />
      <div className="mb-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-[minmax(0,2fr)_repeat(3,minmax(0,1fr))]">
        <div className="relative sm:col-span-2 lg:col-span-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
          <Input aria-label="Search assets" placeholder="Search assets" className="bg-card pl-9" value={search.q ?? ""} onChange={(e) => setFilter({ q: e.target.value || undefined })} />
        </div>
        <NativeSelect aria-label="Filter by type" value={search.type ?? ""} onChange={(e) => setFilter({ type: e.target.value || undefined })}>
          <option value="">All types</option>
          <option value="image">Images</option>
          <option value="file">Other files</option>
          <option value="link">Links</option>
          <option value="reference">References</option>
        </NativeSelect>
        <NativeSelect aria-label="Filter by collection" value={search.collection ?? ""} onChange={(e) => setFilter({ collection: e.target.value || undefined })}>
          <option value="">Any collection</option>
          {(collections.data ?? []).map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </NativeSelect>
        <NativeSelect aria-label="Filter by tag" value={search.tag ?? ""} onChange={(e) => setFilter({ tag: e.target.value || undefined })}>
          <option value="">Any tag</option>
          {tags.map((t) => (
            <option key={t}>{t}</option>
          ))}
        </NativeSelect>
      </div>
      {assets.isPending ? (
        <LoadingGrid count={8} className="grid-cols-2 sm:grid-cols-3 xl:grid-cols-4" />
      ) : assets.isError ? (
        <ErrorState message={errorMessage(assets.error)} onRetry={() => void assets.refetch()} />
      ) : list.length === 0 ? (
        filtered || brandId ? (
          <EmptyState
            title="No assets match"
            description="Try a different search, filter or brand."
            action={
              filtered ? (
                <Button variant="outline" onClick={() => void navigate({ to: ".", search: {}, replace: true })}>
                  Clear filters
                </Button>
              ) : undefined
            }
          />
        ) : (
          <EmptyState title="Your library is empty" description="Upload artwork, mockups and source files, or save links to Canva designs and Drive folders." action={<Button onClick={() => setAdding(true)}>Add your first asset</Button>} />
        )
      ) : (
        <>
          {signed.isError ? <p className="mb-3 text-sm text-destructive">Previews couldn't be loaded. Your files are safe; try reloading the page.</p> : null}
          <ul className="grid grid-cols-2 gap-5 sm:grid-cols-3 xl:grid-cols-4">
            {list.map((a) => (
              <li key={a.id}>
                <button type="button" onClick={() => setOpenId(a.id)} aria-label={`Open ${a.title}`} className="group block w-full overflow-hidden rounded-lg border bg-card text-left transition-colors hover:border-primary/40">
                  <AssetPreview asset={a} url={urlOf(a)} />
                  <div className="p-3">
                    <p className="truncate text-sm font-medium group-hover:underline">{a.title}</p>
                    <p className="truncate text-xs text-muted-foreground">
                      {[brands.find((b) => b.id === a.brand_id)?.name, a.asset_collections.length > 0 ? `${a.asset_collections.length} collection${a.asset_collections.length === 1 ? "" : "s"}` : null, a.is_reference ? "Reference" : null].filter(Boolean).join(" · ") || "Not attached"}
                    </p>
                    {a.tags.length > 0 ? (
                      <div className="mt-2 flex flex-wrap gap-1">
                        {a.tags.slice(0, 3).map((t) => (
                          <Chip key={t}>{t}</Chip>
                        ))}
                      </div>
                    ) : null}
                  </div>
                </button>
              </li>
            ))}
          </ul>
        </>
      )}
      <AssetCreateDialog open={adding} onOpenChange={setAdding} />
      <AssetEditDialog asset={open} url={open ? urlOf(open) : undefined} onClose={() => setOpenId(null)} />
    </>
  );
}
