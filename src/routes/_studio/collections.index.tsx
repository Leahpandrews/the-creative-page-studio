import { Link, createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { Plus, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { supabase } from "@/integrations/supabase/client";
import { Cover, EmptyState, ErrorState, Field, LoadingGrid, NativeSelect, PageHeader, SampleBadge, StatusBadge } from "@/components/studio/ui";
import { pageHead } from "@/lib/head";
import { useAssets, useCollections, useSignedUrls, useWrite } from "@/lib/studio-data";
import { PIPELINE, errorMessage, formatDate, isImage, parseSwatches } from "@/lib/studio";
import { useWorkspace } from "@/lib/workspace";

export const Route = createFileRoute("/_studio/collections/")({
  head: () => pageHead("Collections", "A gallery of your product collections, each with its own brief, palette, references and tasks."),
  component: Collections,
});

function NewCollectionDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (o: boolean) => void }) {
  const { org, brands, brandId } = useWorkspace();
  const { write, pending } = useWrite();
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [summary, setSummary] = useState("");
  const [brand, setBrand] = useState(brandId ?? "");
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    const res = await write(
      () =>
        supabase
          .from("collections")
          .insert({ organization_id: org.id, name: name.trim(), summary: summary.trim() || null, brand_id: brand || null, status: "planning" })
          .select("id")
          .single(),
      "Collection created",
    );
    const row = res.data as { id?: string } | null;
    if (res.ok && row?.id) {
      onOpenChange(false);
      setName("");
      setSummary("");
      void navigate({ to: "/collections/$collectionId", params: { collectionId: row.id } });
    }
  };
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="font-display text-3xl">New collection</DialogTitle>
          <DialogDescription>Start a collection from scratch. To build one from a saved idea, use "Turn into collection" in the Idea Bank.</DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="space-y-4">
          <Field label="Name">{(id) => <Input id={id} value={name} onChange={(e) => setName(e.target.value)} required autoFocus />}</Field>
          <Field label="Summary">{(id) => <Textarea id={id} rows={3} value={summary} onChange={(e) => setSummary(e.target.value)} />}</Field>
          <Field label="Brand">
            {(id) => (
              <NativeSelect id={id} value={brand} onChange={(e) => setBrand(e.target.value)}>
                <option value="">No brand</option>
                {brands.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name}
                  </option>
                ))}
              </NativeSelect>
            )}
          </Field>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={pending || !name.trim()}>
              {pending ? "Creating…" : "Create collection"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function Collections() {
  const { org, brands, brandId } = useWorkspace();
  const collections = useCollections(org.id);
  const assets = useAssets(org.id);
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("");
  const [creating, setCreating] = useState(false);

  const list = (collections.data ?? []).filter((c) => {
    if (brandId && c.brand_id !== brandId) return false;
    if (status ? c.status !== status : c.status === "archived") return false;
    return !q.trim() || `${c.name} ${c.summary ?? ""}`.toLowerCase().includes(q.trim().toLowerCase());
  });
  const coverPath = (id: string) => (assets.data ?? []).find((a) => isImage(a.mime_type) && a.storage_path && a.asset_collections.some((l) => l.collection_id === id))?.storage_path ?? null;
  const signed = useSignedUrls(list.map((c) => coverPath(c.id)));
  const filtered = !!(q || status || brandId);

  return (
    <>
      <PageHeader
        eyebrow="Plan"
        title="Collections"
        description="Each collection holds its creative brief, palette, references, deliverables and tasks."
        actions={
          <Button onClick={() => setCreating(true)}>
            <Plus className="size-4" aria-hidden /> New collection
          </Button>
        }
      />
      <div className="mb-6 grid gap-3 sm:grid-cols-[minmax(0,1fr)_14rem]">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
          <Input aria-label="Search collections" placeholder="Search collections" className="bg-card pl-9" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
        <NativeSelect aria-label="Filter by status" value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">All active statuses</option>
          {PIPELINE.map((p) => (
            <option key={p.value} value={p.value}>
              {p.label}
            </option>
          ))}
        </NativeSelect>
      </div>
      {collections.isPending ? (
        <LoadingGrid />
      ) : collections.isError ? (
        <ErrorState message={errorMessage(collections.error)} onRetry={() => void collections.refetch()} />
      ) : list.length === 0 ? (
        filtered ? (
          <EmptyState title="No collections match" description="Try a different search, status or brand." />
        ) : (
          <EmptyState title="No collections yet" description="A collection is where an idea becomes a plan. Create one here, or turn a saved idea into one from the Idea Bank." action={<Button onClick={() => setCreating(true)}>New collection</Button>} />
        )
      ) : (
        <ul className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
          {list.map((c, idx) => {
            const path = coverPath(c.id);
            const url = path ? signed.data?.[path] : undefined;
            return (
              <li key={c.id}>
                <Link to="/collections/$collectionId" params={{ collectionId: c.id }} className="group block overflow-hidden rounded-lg border bg-card transition-colors hover:border-primary/40">
                  {url && idx === 0 ? (
                    <img src={url} alt={c.name} fetchPriority="high" className="aspect-[4/3] w-full object-cover" />
                  ) : (
                    <Cover imageUrl={url} colors={parseSwatches(c.collection_briefs?.colors)} fallback={c.cover_color} alt={c.name} />
                  )}
                  <div className="p-5">
                    <div className="flex flex-wrap items-center gap-2">
                      <StatusBadge status={c.status} />
                      {c.is_sample ? <SampleBadge /> : null}
                    </div>
                    <h2 className="mt-2 break-words text-3xl leading-tight group-hover:underline">{c.name}</h2>
                    {c.summary ? <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{c.summary}</p> : null}
                    <p className="mt-3 truncate text-xs text-muted-foreground">
                      {[brands.find((b) => b.id === c.brand_id)?.name, c.target_launch_date ? `Launch ${formatDate(c.target_launch_date)}` : null].filter(Boolean).join(" · ") || "No brand or launch date"}
                    </p>
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
      <NewCollectionDialog open={creating} onOpenChange={setCreating} />
    </>
  );
}
