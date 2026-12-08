import { Link, createFileRoute } from "@tanstack/react-router";
import { ArrowRight, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { Cover, ErrorState, LoadingGrid, PageHeader, SampleBadge, StatusBadge } from "@/components/studio/ui";
import { useQuickCapture } from "@/components/studio/shell";
import { pageHead } from "@/lib/head";
import { useAssets, useCollections, useIdeas, useSignedUrls, useTasks, useWrite } from "@/lib/studio-data";
import { errorMessage, formatDate, isImage, parseSwatches } from "@/lib/studio";
import { useWorkspace } from "@/lib/workspace";

export const Route = createFileRoute("/_studio/dashboard")({
  head: () => pageHead("Overview", "Your studio at a glance: record counts, recent collections and priorities."),
  component: Dashboard,
});

function Dashboard() {
  const { org, brands, brandId } = useWorkspace();
  const capture = useQuickCapture();
  const ideas = useIdeas(org.id);
  const collections = useCollections(org.id);
  const assets = useAssets(org.id);
  const tasks = useTasks(org.id);
  const { write, pending } = useWrite();

  const byBrand = <T extends { brand_id: string | null }>(rows: T[] | undefined) => (rows ?? []).filter((r) => !brandId || r.brand_id === brandId);
  const cols = byBrand(collections.data);
  const colIds = new Set(cols.map((c) => c.id));
  const liveIdeas = byBrand(ideas.data).filter((i) => i.status !== "archived");
  const liveCols = cols.filter((c) => c.status !== "archived");
  const openTasks = (tasks.data ?? []).filter((t) => !t.done && colIds.has(t.collection_id));
  const brandAssets = byBrand(assets.data);

  const coverPath = (collectionId: string) => (assets.data ?? []).find((a) => isImage(a.mime_type) && a.storage_path && a.asset_collections.some((l) => l.collection_id === collectionId))?.storage_path ?? null;
  const recent = liveCols.slice(0, 3);
  const signed = useSignedUrls(recent.map((c) => coverPath(c.id)));

  const priorities = liveIdeas.filter((i) => i.priority === "high" && !i.converted_collection_id).slice(0, 5);
  const upcoming = [...openTasks].sort((a, b) => (a.due_date ?? "9999").localeCompare(b.due_date ?? "9999")).slice(0, 5);
  const hasSample = brands.some((b) => b.is_sample) || (collections.data ?? []).some((c) => c.is_sample);
  const loading = ideas.isPending || collections.isPending || assets.isPending || tasks.isPending;
  const failed = [ideas, collections, assets, tasks].find((q) => q.isError);
  const isEmpty = !loading && (ideas.data?.length ?? 0) === 0 && (collections.data?.length ?? 0) === 0;

  const stats = [
    { label: "Active ideas", value: liveIdeas.length, to: "/ideas" as const },
    { label: "Collections", value: liveCols.length, to: "/collections" as const },
    { label: "Assets", value: brandAssets.length, to: "/assets" as const },
    { label: "Open tasks", value: openTasks.length, to: "/pipeline" as const },
  ];

  return (
    <>
      <PageHeader
        eyebrow={brandId ? brands.find((b) => b.id === brandId)?.name ?? "Brand" : "All brands"}
        title="Overview"
        description="Counts come straight from your saved records."
        actions={
          <Button onClick={capture}>
            <Plus className="size-4" aria-hidden /> Quick capture
          </Button>
        }
      />
      {failed ? <ErrorState message={errorMessage(failed.error)} onRetry={() => void failed.refetch()} /> : null}
      {loading ? (
        <LoadingGrid count={4} className="xl:grid-cols-4" />
      ) : (
        <>
          <dl className="grid grid-cols-2 gap-4 xl:grid-cols-4">
            {stats.map((s) => (
              <Link key={s.label} to={s.to} className="rounded-lg border bg-card p-5 transition-colors hover:border-primary/40">
                <dt className="text-xs uppercase tracking-[0.16em] text-muted-foreground">{s.label}</dt>
                <dd className="mt-2 font-display text-5xl font-semibold leading-none">{s.value}</dd>
              </Link>
            ))}
          </dl>

          {isEmpty ? (
            <section className="mt-8 rounded-lg border bg-card p-8">
              <h2 className="text-3xl">Your studio is empty</h2>
              <p className="mt-2 max-w-xl text-sm text-muted-foreground">Capture your first idea, or add optional sample data to look around. Sample records are clearly marked, contain no sales figures, and can be removed in one step from Brands &amp; settings.</p>
              <div className="mt-5 flex flex-wrap gap-2">
                <Button onClick={capture}>Capture an idea</Button>
                {!hasSample ? (
                  <Button variant="outline" disabled={pending} onClick={() => void write(() => supabase.rpc("seed_sample_data", { _org: org.id }), "Sample data added")}>
                    {pending ? "Adding…" : "Add sample data"}
                  </Button>
                ) : null}
              </div>
            </section>
          ) : null}

          <section className="mt-10" aria-labelledby="recent-h">
            <div className="mb-4 flex items-end justify-between gap-3">
              <h2 id="recent-h" className="text-3xl">
                Recent collections
              </h2>
              <Link to="/collections" className="inline-flex shrink-0 items-center gap-1 text-sm font-medium text-primary hover:underline">
                All collections <ArrowRight className="size-4" aria-hidden />
              </Link>
            </div>
            {recent.length === 0 ? (
              <p className="rounded-lg border border-dashed bg-card p-6 text-sm text-muted-foreground">No collections yet. Turn an idea into a collection from the Idea Bank, or start one in Collections.</p>
            ) : (
              <ul className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {recent.map((c) => {
                  const path = coverPath(c.id);
                  return (
                    <li key={c.id}>
                      <Link to="/collections/$collectionId" params={{ collectionId: c.id }} className="group block overflow-hidden rounded-lg border bg-card">
                        <Cover imageUrl={path ? signed.data?.[path] : undefined} colors={parseSwatches(c.collection_briefs?.colors)} fallback={c.cover_color} alt={c.name} />
                        <div className="p-4">
                          <div className="flex flex-wrap items-center gap-2">
                            <StatusBadge status={c.status} />
                            {c.is_sample ? <SampleBadge /> : null}
                          </div>
                          <h3 className="mt-2 truncate text-2xl group-hover:underline">{c.name}</h3>
                          <p className="text-xs text-muted-foreground">Updated {formatDate(c.updated_at)}</p>
                        </div>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>

          <div className="mt-10 grid gap-8 lg:grid-cols-2">
            <section aria-labelledby="prio-h">
              <h2 id="prio-h" className="mb-3 text-3xl">
                High-priority ideas
              </h2>
              {priorities.length === 0 ? (
                <p className="rounded-lg border border-dashed bg-card p-5 text-sm text-muted-foreground">Nothing marked high priority.</p>
              ) : (
                <ul className="divide-y rounded-lg border bg-card">
                  {priorities.map((i) => (
                    <li key={i.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 px-4 py-3">
                      <div className="min-w-0">
                        <p className="truncate font-medium">{i.title}</p>
                        <p className="truncate text-xs text-muted-foreground">{[i.niche, i.target_launch_date ? `Launch ${formatDate(i.target_launch_date)}` : null].filter(Boolean).join(" · ") || "No details yet"}</p>
                      </div>
                      <StatusBadge status={i.status} />
                    </li>
                  ))}
                </ul>
              )}
              <Link to="/ideas" className="mt-3 inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline">
                Open Idea Bank <ArrowRight className="size-4" aria-hidden />
              </Link>
            </section>
            <section aria-labelledby="tasks-h">
              <h2 id="tasks-h" className="mb-3 text-3xl">
                Next tasks
              </h2>
              {upcoming.length === 0 ? (
                <p className="rounded-lg border border-dashed bg-card p-5 text-sm text-muted-foreground">No open tasks. Add tasks on a collection page.</p>
              ) : (
                <ul className="divide-y rounded-lg border bg-card">
                  {upcoming.map((t) => (
                    <li key={t.id}>
                      <Link to="/collections/$collectionId" params={{ collectionId: t.collection_id }} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 px-4 py-3 hover:bg-muted/60">
                        <div className="min-w-0">
                          <p className="truncate font-medium">{t.title}</p>
                          <p className="truncate text-xs text-muted-foreground">{t.collections?.name ?? "Collection"}</p>
                        </div>
                        <span className="shrink-0 text-xs text-muted-foreground">{t.due_date ? `Due ${formatDate(t.due_date)}` : "No due date"}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>
        </>
      )}
    </>
  );
}
