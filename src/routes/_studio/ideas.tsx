import { Link, createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { Archive, ArchiveRestore, ExternalLink, FolderPlus, Pencil, Plus, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { supabase } from "@/integrations/supabase/client";
import { IdeaDialog } from "@/components/studio/idea-dialog";
import { Chip, EmptyState, ErrorState, LoadingGrid, NativeSelect, PageHeader, SampleBadge, StatusBadge } from "@/components/studio/ui";
import { pageHead } from "@/lib/head";
import { useIdeas, useWrite } from "@/lib/studio-data";
import { PIPELINE, PRIORITIES, SEASONS, errorMessage, filterIdeas, formatDate, isSafeUrl, statusPatch, type Idea } from "@/lib/studio";
import { useWorkspace } from "@/lib/workspace";

type IdeaSearch = { q?: string | undefined; status?: string | undefined; priority?: string | undefined; season?: string | undefined; tag?: string | undefined };
const str = (v: unknown) => (typeof v === "string" && v ? v : undefined);

export const Route = createFileRoute("/_studio/ideas")({
  validateSearch: (s: Record<string, unknown>): IdeaSearch => ({ q: str(s["q"]), status: str(s["status"]), priority: str(s["priority"]), season: str(s["season"]), tag: str(s["tag"]) }),
  head: () => pageHead("Idea Bank", "Capture, search and organise product ideas, notes and links, then turn the best ones into collections."),
  component: Ideas,
});

const KIND_LABEL: Record<string, string> = { idea: "Idea", note: "Note", url: "Link" };

function Ideas() {
  const { org, brands, brandId } = useWorkspace();
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const go = useNavigate();
  const ideas = useIdeas(org.id);
  const { write, pending } = useWrite();
  const [editing, setEditing] = useState<Idea | null>(null);
  const [creating, setCreating] = useState(false);

  const setFilter = (patch: IdeaSearch) => void navigate({ to: ".", search: (prev) => ({ ...prev, ...patch }), replace: true });
  const all = ideas.data ?? [];
  const tags = [...new Set(all.flatMap((i) => i.tags))].sort((a, b) => a.localeCompare(b));
  const list = filterIdeas(all, { ...search, brandId });
  const hasFilters = !!(search.q || search.status || search.priority || search.season || search.tag);
  const brandName = (id: string | null) => brands.find((b) => b.id === id)?.name;

  const convert = async (idea: Idea) => {
    const res = await write(() => supabase.rpc("convert_idea_to_collection", { _idea: idea.id }), "Collection created from this idea");
    if (res.ok && typeof res.data === "string") void go({ to: "/collections/$collectionId", params: { collectionId: res.data } });
  };
  const setArchived = (idea: Idea, archived: boolean) =>
    void write(() => supabase.from("ideas").update(statusPatch(archived ? "archived" : "captured")).eq("id", idea.id), archived ? "Idea archived" : "Idea restored");

  return (
    <>
      <PageHeader
        eyebrow="Capture"
        title="Idea Bank"
        description="Every idea, note and link you've saved. Archived entries are hidden unless you filter for them."
        actions={
          <Button onClick={() => setCreating(true)}>
            <Plus className="size-4" aria-hidden /> New idea
          </Button>
        }
      />
      <div className="mb-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-[minmax(0,2fr)_repeat(4,minmax(0,1fr))]">
        <div className="relative sm:col-span-2 lg:col-span-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
          <Input aria-label="Search ideas" placeholder="Search ideas" className="bg-card pl-9" value={search.q ?? ""} onChange={(e) => setFilter({ q: e.target.value || undefined })} />
        </div>
        <NativeSelect aria-label="Filter by status" value={search.status ?? ""} onChange={(e) => setFilter({ status: e.target.value || undefined })}>
          <option value="">All active statuses</option>
          {PIPELINE.map((p) => (
            <option key={p.value} value={p.value}>
              {p.label}
            </option>
          ))}
        </NativeSelect>
        <NativeSelect aria-label="Filter by priority" value={search.priority ?? ""} onChange={(e) => setFilter({ priority: e.target.value || undefined })}>
          <option value="">Any priority</option>
          {PRIORITIES.map((p) => (
            <option key={p} value={p}>
              {p[0]?.toUpperCase()}
              {p.slice(1)} priority
            </option>
          ))}
        </NativeSelect>
        <NativeSelect aria-label="Filter by season" value={search.season ?? ""} onChange={(e) => setFilter({ season: e.target.value || undefined })}>
          <option value="">Any season</option>
          {SEASONS.map((s) => (
            <option key={s}>{s}</option>
          ))}
        </NativeSelect>
        <NativeSelect aria-label="Filter by tag" value={search.tag ?? ""} onChange={(e) => setFilter({ tag: e.target.value || undefined })}>
          <option value="">Any tag</option>
          {tags.map((t) => (
            <option key={t}>{t}</option>
          ))}
        </NativeSelect>
      </div>

      {ideas.isPending ? (
        <LoadingGrid />
      ) : ideas.isError ? (
        <ErrorState message={errorMessage(ideas.error)} onRetry={() => void ideas.refetch()} />
      ) : list.length === 0 ? (
        hasFilters || brandId ? (
          <EmptyState
            title="No ideas match"
            description="Try a different search, filter or brand."
            action={
              hasFilters ? (
                <Button variant="outline" onClick={() => void navigate({ to: ".", search: {}, replace: true })}>
                  Clear filters
                </Button>
              ) : undefined
            }
          />
        ) : (
          <EmptyState title="Your Idea Bank is empty" description="Save the first thing on your mind: a product idea, a note, or a link you want to come back to." action={<Button onClick={() => setCreating(true)}>Capture an idea</Button>} />
        )
      ) : (
        <>
          <p className="mb-3 text-sm text-muted-foreground" role="status">
            {list.length} {list.length === 1 ? "entry" : "entries"}
          </p>
          <ul className="grid gap-4 lg:grid-cols-2">
            {list.map((i) => (
              <li key={i.id} className="flex flex-col rounded-lg border bg-card p-5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-medium uppercase tracking-[0.14em] text-muted-foreground">{KIND_LABEL[i.kind] ?? i.kind}</span>
                  <StatusBadge status={i.status} />
                  {i.priority === "high" ? <span className="rounded-full bg-terracotta/60 px-2.5 py-0.5 text-xs font-medium">High priority</span> : null}
                  {i.is_sample ? <SampleBadge /> : null}
                </div>
                <h2 className="mt-2 break-words text-2xl leading-snug">{i.title}</h2>
                {i.description ? <p className="mt-1 line-clamp-3 text-sm text-muted-foreground">{i.description}</p> : null}
                <dl className="mt-3 grid grid-cols-[auto_minmax(0,1fr)] gap-x-3 gap-y-1 text-sm">
                  {brandName(i.brand_id) ? (
                    <>
                      <dt className="text-muted-foreground">Brand</dt>
                      <dd className="truncate">{brandName(i.brand_id)}</dd>
                    </>
                  ) : null}
                  {i.niche ? (
                    <>
                      <dt className="text-muted-foreground">Niche</dt>
                      <dd className="truncate">{i.niche}</dd>
                    </>
                  ) : null}
                  {i.target_audience ? (
                    <>
                      <dt className="text-muted-foreground">Audience</dt>
                      <dd className="truncate">{i.target_audience}</dd>
                    </>
                  ) : null}
                  {i.product_types.length > 0 ? (
                    <>
                      <dt className="text-muted-foreground">Products</dt>
                      <dd className="truncate">{i.product_types.join(", ")}</dd>
                    </>
                  ) : null}
                  {i.season || i.target_launch_date ? (
                    <>
                      <dt className="text-muted-foreground">Timing</dt>
                      <dd className="truncate">{[i.season, i.target_launch_date ? `launch ${formatDate(i.target_launch_date)}` : null].filter(Boolean).join(" · ")}</dd>
                    </>
                  ) : null}
                </dl>
                {i.source_url && isSafeUrl(i.source_url) ? (
                  <a href={i.source_url} target="_blank" rel="noopener noreferrer" className="mt-2 inline-flex max-w-full items-center gap-1 text-sm text-primary hover:underline">
                    <ExternalLink className="size-3.5 shrink-0" aria-hidden />
                    <span className="truncate">{i.source_url}</span>
                  </a>
                ) : null}
                {i.tags.length > 0 ? (
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {i.tags.map((t) => (
                      <Chip key={t}>{t}</Chip>
                    ))}
                  </div>
                ) : null}
                <div className="mt-4 flex flex-wrap gap-2 border-t pt-4">
                  <Button variant="outline" size="sm" onClick={() => setEditing(i)} aria-label={`Edit ${i.title}`}>
                    <Pencil className="size-3.5" aria-hidden /> Edit
                  </Button>
                  {i.converted_collection_id ? (
                    <Button asChild variant="outline" size="sm">
                      <Link to="/collections/$collectionId" params={{ collectionId: i.converted_collection_id }}>
                        Open collection
                      </Link>
                    </Button>
                  ) : i.status !== "archived" ? (
                    <Button size="sm" disabled={pending} onClick={() => void convert(i)} aria-label={`Turn ${i.title} into a collection`}>
                      <FolderPlus className="size-3.5" aria-hidden /> Turn into collection
                    </Button>
                  ) : null}
                  {i.status === "archived" ? (
                    <Button variant="ghost" size="sm" disabled={pending} onClick={() => setArchived(i, false)} aria-label={`Restore ${i.title}`}>
                      <ArchiveRestore className="size-3.5" aria-hidden /> Restore
                    </Button>
                  ) : (
                    <Button variant="ghost" size="sm" disabled={pending} onClick={() => setArchived(i, true)} aria-label={`Archive ${i.title}`}>
                      <Archive className="size-3.5" aria-hidden /> Archive
                    </Button>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </>
      )}
      <IdeaDialog open={creating} onOpenChange={setCreating} />
      <IdeaDialog open={!!editing} onOpenChange={(o) => !o && setEditing(null)} idea={editing} />
    </>
  );
}
