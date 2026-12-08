import { Link, createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { ArrowLeft, Link2, Plus, Trash2, Unlink, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { supabase } from "@/integrations/supabase/client";
import { AssetCreateDialog, AssetEditDialog, AssetPreview } from "@/components/studio/asset-dialogs";
import { ConfirmButton, EmptyState, ErrorState, Field, ListEditor, LoadingGrid, NativeSelect, SampleBadge, StatusBadge, SwatchEditor } from "@/components/studio/ui";
import { pageHead } from "@/lib/head";
import { useAssets, useCollection, useDeliverables, useIdeas, useSignedUrls, useTasks, useWrite, type AssetRow } from "@/lib/studio-data";
import { PIPELINE, errorMessage, formatDate, normalizeHex, parseSwatches, type Brief, type Collection, type PipelineStatus, type Swatch } from "@/lib/studio";
import { useWorkspace } from "@/lib/workspace";

export const Route = createFileRoute("/_studio/collections/$collectionId")({
  head: () => pageHead("Collection", "Creative brief, palette, references, deliverables and tasks for one collection."),
  component: CollectionDetail,
});

function Section({ title, description, children, actions }: { title: string; description?: string; children: React.ReactNode; actions?: React.ReactNode }) {
  return (
    <section className="rounded-lg border bg-card p-5 sm:p-7">
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <h2 className="text-3xl">{title}</h2>
          {description ? <p className="mt-1 text-sm text-muted-foreground">{description}</p> : null}
        </div>
        {actions ? <div className="flex shrink-0 flex-wrap gap-2">{actions}</div> : null}
      </div>
      {children}
    </section>
  );
}

function DetailsForm({ collection }: { collection: Collection }) {
  const { brands } = useWorkspace();
  const { write, pending } = useWrite();
  const [name, setName] = useState(collection.name);
  const [summary, setSummary] = useState(collection.summary ?? "");
  const [brand, setBrand] = useState(collection.brand_id ?? "");
  const [launch, setLaunch] = useState(collection.target_launch_date ?? "");
  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    void write(() => supabase.from("collections").update({ name: name.trim(), summary: summary.trim() || null, brand_id: brand || null, target_launch_date: launch || null }).eq("id", collection.id), "Collection saved");
  };
  return (
    <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
      <Field label="Collection name" className="sm:col-span-2">{(id) => <Input id={id} value={name} onChange={(e) => setName(e.target.value)} required />}</Field>
      <Field label="Summary" className="sm:col-span-2">{(id) => <Textarea id={id} rows={2} value={summary} onChange={(e) => setSummary(e.target.value)} />}</Field>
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
      <Field label="Target launch date">{(id) => <Input id={id} type="date" value={launch} onChange={(e) => setLaunch(e.target.value)} />}</Field>
      <div className="sm:col-span-2">
        <Button type="submit" disabled={pending || !name.trim()}>
          {pending ? "Saving…" : "Save details"}
        </Button>
      </div>
    </form>
  );
}

type Draft = { concept: string; audience: string; style: string; notes: string; colors: Swatch[]; fonts: string[]; motifs: string[]; phrases: string[]; prompts: string[] };

function BriefEditor({ collection, brief }: { collection: Collection; brief: Brief | null }) {
  const { write, pending } = useWrite();
  const initial: Draft = {
    concept: brief?.concept ?? "",
    audience: brief?.audience ?? "",
    style: brief?.style_direction ?? "",
    notes: brief?.notes ?? "",
    colors: parseSwatches(brief?.colors),
    fonts: brief?.fonts ?? [],
    motifs: brief?.motifs ?? [],
    phrases: brief?.phrases ?? [],
    prompts: brief?.prompts ?? [],
  };
  const [d, setD] = useState<Draft>(initial);
  const dirty = JSON.stringify(d) !== JSON.stringify(initial);
  const set = <K extends keyof Draft>(k: K, v: Draft[K]) => setD((p) => ({ ...p, [k]: v }));
  const invalidColor = d.colors.some((c) => !normalizeHex(c.hex));
  const save = () =>
    void write(
      () =>
        supabase.from("collection_briefs").upsert(
          {
            collection_id: collection.id,
            organization_id: collection.organization_id,
            concept: d.concept.trim() || null,
            audience: d.audience.trim() || null,
            style_direction: d.style.trim() || null,
            notes: d.notes.trim() || null,
            colors: d.colors.map((c) => ({ name: c.name.trim(), hex: normalizeHex(c.hex) ?? c.hex })),
            fonts: d.fonts,
            motifs: d.motifs,
            phrases: d.phrases,
            prompts: d.prompts,
          },
          { onConflict: "collection_id" },
        ),
      "Brief saved",
    );
  return (
    <Section
      title="Creative brief"
      description="The direction for everything in this collection."
      actions={
        <>
          {dirty ? <span className="self-center text-xs text-muted-foreground">Unsaved changes</span> : null}
          <Button onClick={save} disabled={pending || !dirty || invalidColor}>
            {pending ? "Saving…" : "Save brief"}
          </Button>
        </>
      }
    >
      <div className="grid gap-5 lg:grid-cols-2">
        <Field label="Concept">{(id) => <Textarea id={id} rows={4} value={d.concept} onChange={(e) => set("concept", e.target.value)} />}</Field>
        <Field label="Style direction">{(id) => <Textarea id={id} rows={4} value={d.style} onChange={(e) => set("style", e.target.value)} />}</Field>
        <Field label="Audience">{(id) => <Textarea id={id} rows={3} value={d.audience} onChange={(e) => set("audience", e.target.value)} />}</Field>
        <Field label="Notes">{(id) => <Textarea id={id} rows={3} value={d.notes} onChange={(e) => set("notes", e.target.value)} />}</Field>
      </div>
      <div className="mt-7 grid gap-8 lg:grid-cols-2">
        <div>
          <h3 className="mb-2 text-2xl">Color palette</h3>
          <SwatchEditor swatches={d.colors} onChange={(v) => set("colors", v)} />
        </div>
        <div className="space-y-5">
          <ListEditor label="Fonts" items={d.fonts} onChange={(v) => set("fonts", v)} placeholder="Cormorant Garamond" />
          <ListEditor label="Motifs" items={d.motifs} onChange={(v) => set("motifs", v)} placeholder="Watercolor florals" />
        </div>
        <ListEditor block label="Phrase bank" items={d.phrases} onChange={(v) => set("phrases", v)} placeholder="A phrase or slogan" />
        <ListEditor block label="Prompts" items={d.prompts} onChange={(v) => set("prompts", v)} placeholder="A prompt you want to keep for later" />
      </div>
    </Section>
  );
}

function Checklist({ kind, collection }: { kind: "deliverables" | "tasks"; collection: Collection }) {
  const { org } = useWorkspace();
  const { write, pending } = useWrite();
  const deliverables = useDeliverables(collection.id);
  const tasks = useTasks(org.id);
  const [title, setTitle] = useState("");
  const [extra, setExtra] = useState("");
  const isTasks = kind === "tasks";
  const query = isTasks ? tasks : deliverables;
  const rows = isTasks
    ? (tasks.data ?? []).filter((t) => t.collection_id === collection.id).map((t) => ({ id: t.id, title: t.title, done: t.done, meta: t.due_date ? `Due ${formatDate(t.due_date)}` : "" }))
    : (deliverables.data ?? []).map((x) => ({ id: x.id, title: x.title, done: x.done, meta: x.product_type && x.product_type !== x.title ? x.product_type : "" }));
  const add = async (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const base = { organization_id: collection.organization_id, collection_id: collection.id, title: title.trim() };
    const res = isTasks
      ? await write(() => supabase.from("tasks").insert({ ...base, due_date: extra || null }))
      : await write(() => supabase.from("deliverables").insert({ ...base, product_type: extra.trim() || null }));
    if (res.ok) {
      setTitle("");
      setExtra("");
    }
  };
  const noun = isTasks ? "task" : "deliverable";
  return (
    <Section title={isTasks ? "Tasks" : "Planned deliverables"} description={isTasks ? "What needs doing to get this collection launched." : "The products or files this collection will include."}>
      {query.isPending ? (
        <p role="status" className="text-sm text-muted-foreground">
          Loading…
        </p>
      ) : query.isError ? (
        <ErrorState message={errorMessage(query.error)} onRetry={() => void query.refetch()} />
      ) : rows.length === 0 ? (
        <p className="text-sm text-muted-foreground">No {noun}s yet.</p>
      ) : (
        <ul className="divide-y rounded-md border">
          {rows.map((r) => (
            <li key={r.id} className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 px-3 py-2">
              <input
                type="checkbox"
                className="size-4 accent-primary"
                checked={r.done}
                aria-label={`${r.title} done`}
                onChange={(e) => void write(() => supabase.from(kind).update({ done: e.target.checked }).eq("id", r.id))}
              />
              <div className="min-w-0">
                <p className={`break-words text-sm ${r.done ? "text-muted-foreground line-through" : ""}`}>{r.title}</p>
                {r.meta ? <p className="text-xs text-muted-foreground">{r.meta}</p> : null}
              </div>
              <Button variant="ghost" size="icon" className="size-8" aria-label={`Delete ${r.title}`} onClick={() => void write(() => supabase.from(kind).delete().eq("id", r.id))}>
                <Trash2 className="size-4" aria-hidden />
              </Button>
            </li>
          ))}
        </ul>
      )}
      <form onSubmit={add} className="mt-4 grid gap-2 sm:grid-cols-[minmax(0,1fr)_11rem_auto]">
        <Input aria-label={`New ${noun}`} placeholder={isTasks ? "Add a task" : "Add a deliverable"} value={title} onChange={(e) => setTitle(e.target.value)} />
        {isTasks ? <Input aria-label="Due date" type="date" value={extra} onChange={(e) => setExtra(e.target.value)} /> : <Input aria-label="Product type" placeholder="Product type" value={extra} onChange={(e) => setExtra(e.target.value)} />}
        <Button type="submit" variant="outline" disabled={pending || !title.trim()}>
          <Plus className="size-4" aria-hidden /> Add
        </Button>
      </form>
    </Section>
  );
}

function References({ collection }: { collection: Collection }) {
  const { org } = useWorkspace();
  const assets = useAssets(org.id);
  const { write } = useWrite();
  const [adding, setAdding] = useState<null | "reference" | "asset">(null);
  const [openId, setOpenId] = useState<string | null>(null);
  const linked = (assets.data ?? []).filter((a) => a.asset_collections.some((l) => l.collection_id === collection.id));
  const signed = useSignedUrls(linked.map((a) => a.storage_path));
  const urlOf = (a: AssetRow) => (a.storage_path ? signed.data?.[a.storage_path] : undefined);
  const open = linked.find((a) => a.id === openId) ?? null;
  return (
    <Section
      title="Moodboard & assets"
      description="References, inspiration and working files attached to this collection. Originals are kept as uploaded."
      actions={
        <>
          <Button variant="outline" onClick={() => setAdding("reference")}>
            <Link2 className="size-4" aria-hidden /> Add reference
          </Button>
          <Button variant="outline" onClick={() => setAdding("asset")}>
            <Upload className="size-4" aria-hidden /> Add asset
          </Button>
        </>
      }
    >
      {assets.isPending ? (
        <LoadingGrid count={4} className="grid-cols-2 sm:grid-cols-3 xl:grid-cols-4" />
      ) : assets.isError ? (
        <ErrorState message={errorMessage(assets.error)} onRetry={() => void assets.refetch()} />
      ) : linked.length === 0 ? (
        <p className="text-sm text-muted-foreground">Nothing attached yet. Upload images or files, or save a Canva, Drive or web link.</p>
      ) : (
        <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-4">
          {linked.map((a) => (
            <li key={a.id} className="overflow-hidden rounded-md border">
              <button type="button" onClick={() => setOpenId(a.id)} className="block w-full text-left" aria-label={`Open ${a.title}`}>
                <AssetPreview asset={a} url={urlOf(a)} />
              </button>
              <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-1 px-2.5 py-2">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">{a.title}</p>
                  <p className="text-xs text-muted-foreground">{a.is_reference ? "Reference" : "Asset"}</p>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  className="size-8"
                  aria-label={`Detach ${a.title} from this collection`}
                  onClick={() => void write(() => supabase.from("asset_collections").delete().eq("asset_id", a.id).eq("collection_id", collection.id), "Detached. It's still in your Asset Library.")}
                >
                  <Unlink className="size-4" aria-hidden />
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}
      <AssetCreateDialog open={adding !== null} onOpenChange={(o) => !o && setAdding(null)} collectionId={collection.id} reference={adding === "reference"} />
      <AssetEditDialog asset={open} url={open ? urlOf(open) : undefined} onClose={() => setOpenId(null)} />
    </Section>
  );
}

function CollectionDetail() {
  const { collectionId } = Route.useParams();
  const { org, brands } = useWorkspace();
  const navigate = useNavigate();
  const query = useCollection(collectionId);
  const ideas = useIdeas(org.id);
  const { write } = useWrite();

  const back = (
    <Link to="/collections" className="mb-5 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
      <ArrowLeft className="size-4" aria-hidden /> All collections
    </Link>
  );
  if (query.isPending) {
    return (
      <>
        {back}
        <LoadingGrid count={3} className="sm:grid-cols-1 xl:grid-cols-1" />
      </>
    );
  }
  if (query.isError) {
    return (
      <>
        {back}
        <ErrorState message={errorMessage(query.error)} onRetry={() => void query.refetch()} />
      </>
    );
  }
  const c = query.data;
  if (!c) {
    return (
      <>
        {back}
        <EmptyState title="Collection not found" description="It may have been deleted, or it belongs to a different workspace." />
      </>
    );
  }
  const { collection_briefs: brief, ...collection } = c;
  const source = ideas.data?.find((i) => i.id === collection.source_idea_id);
  const remove = async () => {
    const res = await write(() => supabase.from("collections").delete().eq("id", collection.id), "Collection deleted");
    if (res.ok) void navigate({ to: "/collections" });
  };

  return (
    <>
      {back}
      <header className="mb-8 flex flex-col gap-4 border-b pb-6 lg:flex-row lg:items-end lg:justify-between">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge status={collection.status} />
            {collection.is_sample ? <SampleBadge /> : null}
            <span className="text-xs text-muted-foreground">{brands.find((b) => b.id === collection.brand_id)?.name ?? "No brand"}</span>
          </div>
          <h1 className="mt-2 break-words text-4xl leading-tight sm:text-5xl">{collection.name}</h1>
          {collection.source_idea_id ? (
            <p className="mt-2 text-sm text-muted-foreground">
              Started from the idea{" "}
              {source ? (
                <Link to="/ideas" search={{ q: source.title, status: source.status === "archived" ? "archived" : undefined }} className="font-medium text-primary hover:underline">
                  {source.title}
                </Link>
              ) : (
                "in your Idea Bank"
              )}
              .
            </p>
          ) : null}
        </div>
        <div className="flex shrink-0 flex-wrap items-end gap-3">
          <Field label="Status">
            {(id) => (
              <NativeSelect
                id={id}
                className="w-44"
                value={collection.status}
                onChange={(e) => void write(() => supabase.from("collections").update({ status: e.target.value as PipelineStatus }).eq("id", collection.id), "Status updated")}
              >
                {PIPELINE.map((p) => (
                  <option key={p.value} value={p.value}>
                    {p.label}
                  </option>
                ))}
              </NativeSelect>
            )}
          </Field>
          <ConfirmButton
            trigger={
              <Button variant="ghost" className="text-destructive">
                <Trash2 className="size-4" aria-hidden /> Delete
              </Button>
            }
            title="Delete this collection?"
            description="Its brief, deliverables and tasks are deleted with it. Attached files stay in your Asset Library, and the original idea stays in your Idea Bank."
            confirmLabel="Delete collection"
            onConfirm={() => void remove()}
          />
        </div>
      </header>
      <div className="space-y-6">
        <Section title="Details">
          <DetailsForm key={collection.updated_at} collection={collection} />
        </Section>
        <BriefEditor key={brief?.updated_at ?? "new"} collection={collection} brief={brief} />
        <References collection={collection} />
        <div className="grid gap-6 xl:grid-cols-2">
          <Checklist kind="deliverables" collection={collection} />
          <Checklist kind="tasks" collection={collection} />
        </div>
      </div>
    </>
  );
}
