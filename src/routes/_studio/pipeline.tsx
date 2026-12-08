import { Link, createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { ErrorState, LoadingGrid, PageHeader, SampleBadge } from "@/components/studio/ui";
import { pageHead } from "@/lib/head";
import { useCollections, useIdeas, useWrite } from "@/lib/studio-data";
import { PIPELINE, errorMessage, formatDate, statusPatch, type PipelineStatus } from "@/lib/studio";
import { useWorkspace } from "@/lib/workspace";

export const Route = createFileRoute("/_studio/pipeline")({
  head: () => pageHead("Pipeline", "Move ideas and collections through captured, research, planning, design, QA, listing prep, published and archived."),
  component: Pipeline,
});

type Card = { key: string; type: "idea" | "collection"; id: string; title: string; status: PipelineStatus; meta: string; sample: boolean };

function Pipeline() {
  const { org, brandId } = useWorkspace();
  const ideas = useIdeas(org.id);
  const collections = useCollections(org.id);
  const { write } = useWrite();
  const [over, setOver] = useState<PipelineStatus | null>(null);

  const cards: Card[] = [
    ...(collections.data ?? [])
      .filter((c) => !brandId || c.brand_id === brandId)
      .map((c): Card => ({ key: `collection:${c.id}`, type: "collection", id: c.id, title: c.name, status: c.status, meta: c.target_launch_date ? `Launch ${formatDate(c.target_launch_date)}` : "", sample: c.is_sample })),
    // An idea that became a collection is tracked through its collection, so it appears once.
    ...(ideas.data ?? [])
      .filter((i) => !i.converted_collection_id && (!brandId || i.brand_id === brandId))
      .map((i): Card => ({ key: `idea:${i.id}`, type: "idea", id: i.id, title: i.title, status: i.status, meta: i.priority === "high" ? "High priority" : "", sample: i.is_sample })),
  ];

  const move = (card: Card, status: PipelineStatus) => {
    if (card.status === status) return;
    const label = PIPELINE.find((p) => p.value === status)?.label ?? status;
    void write(
      () => (card.type === "idea" ? supabase.from("ideas").update(statusPatch(status)).eq("id", card.id) : supabase.from("collections").update({ status }).eq("id", card.id)),
      `Moved to ${label}`,
    );
  };

  const failed = [ideas, collections].find((q) => q.isError);
  return (
    <>
      <PageHeader eyebrow="Track" title="Pipeline" description="Drag a card to another column, or use its “Move to” menu. Ideas that became collections are tracked as the collection." />
      {ideas.isPending || collections.isPending ? (
        <LoadingGrid count={4} className="xl:grid-cols-4" />
      ) : failed ? (
        <ErrorState message={errorMessage(failed.error)} onRetry={() => void failed.refetch()} />
      ) : (
        <div className="-mx-4 overflow-x-auto px-4 pb-4 sm:-mx-8 sm:px-8 lg:-mx-12 lg:px-12">
          <div className="flex gap-4">
            {PIPELINE.map((col) => {
              const items = cards.filter((c) => c.status === col.value);
              return (
                <section
                  key={col.value}
                  aria-label={`${col.label} column`}
                  onDragOver={(e) => {
                    e.preventDefault();
                    setOver(col.value);
                  }}
                  onDragLeave={() => setOver((o) => (o === col.value ? null : o))}
                  onDrop={(e) => {
                    e.preventDefault();
                    setOver(null);
                    const card = cards.find((c) => c.key === e.dataTransfer.getData("text/plain"));
                    if (card) move(card, col.value);
                  }}
                  className={`flex w-64 shrink-0 flex-col rounded-lg border p-3 ${over === col.value ? "border-primary bg-secondary" : "bg-muted/60"}`}
                >
                  <h2 className="mb-3 flex items-baseline justify-between px-1 text-xl">
                    {col.label}
                    <span className="font-sans text-xs font-medium text-muted-foreground">{items.length}</span>
                  </h2>
                  <ul className="flex min-h-24 flex-col gap-2">
                    {items.length === 0 ? <li className="rounded-md border border-dashed px-3 py-6 text-center text-xs text-muted-foreground">Nothing here</li> : null}
                    {items.map((c) => (
                      <li key={c.key} draggable onDragStart={(e) => e.dataTransfer.setData("text/plain", c.key)} className="cursor-grab rounded-md border bg-card p-3 active:cursor-grabbing">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className={`rounded-full px-2 py-0.5 text-[11px] font-medium uppercase tracking-wide ${c.type === "collection" ? "bg-primary text-primary-foreground" : "bg-dusty/60"}`}>{c.type === "collection" ? "Collection" : "Idea"}</span>
                          {c.sample ? <SampleBadge /> : null}
                        </div>
                        {c.type === "collection" ? (
                          <Link to="/collections/$collectionId" params={{ collectionId: c.id }} className="mt-1.5 block break-words text-sm font-medium hover:underline">
                            {c.title}
                          </Link>
                        ) : (
                          <Link to="/ideas" search={{ q: c.title, status: c.status === "archived" ? "archived" : undefined }} className="mt-1.5 block break-words text-sm font-medium hover:underline">
                            {c.title}
                          </Link>
                        )}
                        {c.meta ? <p className="mt-0.5 text-xs text-muted-foreground">{c.meta}</p> : null}
                        <select aria-label={`Move ${c.title} to`} value={c.status} onChange={(e) => move(c, e.target.value as PipelineStatus)} className="mt-2 h-8 w-full rounded border border-input bg-background px-2 text-xs">
                          {PIPELINE.map((p) => (
                            <option key={p.value} value={p.value}>
                              {p.value === c.status ? `In ${p.label}` : `Move to ${p.label}`}
                            </option>
                          ))}
                        </select>
                      </li>
                    ))}
                  </ul>
                </section>
              );
            })}
          </div>
        </div>
      )}
    </>
  );
}
