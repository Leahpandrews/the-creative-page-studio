import { useEffect, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { supabase } from "@/integrations/supabase/client";
import { useWrite } from "@/lib/studio-data";
import { useWorkspace } from "@/lib/workspace";
import { PIPELINE, PRIORITIES, SEASONS, isSafeUrl, splitList, statusPatch, type Idea, type PipelineStatus } from "@/lib/studio";
import { Field, NativeSelect } from "./ui";

type Kind = "idea" | "note" | "url";
const KINDS: { value: Kind; label: string }[] = [
  { value: "idea", label: "Idea" },
  { value: "note", label: "Note" },
  { value: "url", label: "Link" },
];

type Form = {
  kind: Kind;
  title: string;
  description: string;
  brandId: string;
  niche: string;
  audience: string;
  productTypes: string;
  tags: string;
  sourceUrl: string;
  research: string;
  season: string;
  priority: string;
  status: PipelineStatus;
  launch: string;
};

function toForm(idea: Idea | null, brandId: string | null, kind: Kind): Form {
  return {
    kind: idea ? (idea.kind as Kind) : kind,
    title: idea?.title ?? "",
    description: idea?.description ?? "",
    brandId: idea ? (idea.brand_id ?? "") : (brandId ?? ""),
    niche: idea?.niche ?? "",
    audience: idea?.target_audience ?? "",
    productTypes: idea?.product_types.join(", ") ?? "",
    tags: idea?.tags.join(", ") ?? "",
    sourceUrl: idea?.source_url ?? "",
    research: idea?.research_notes ?? "",
    season: idea?.season ?? "",
    priority: idea?.priority ?? "medium",
    status: idea?.status ?? "captured",
    launch: idea?.target_launch_date ?? "",
  };
}

/** One dialog for quick capture (short form) and full create/edit of an idea. */
export function IdeaDialog({ open, onOpenChange, idea = null, quick = false, defaultKind = "idea" }: { open: boolean; onOpenChange: (o: boolean) => void; idea?: Idea | null; quick?: boolean; defaultKind?: Kind }) {
  const { org, brands, brandId } = useWorkspace();
  const { write, pending } = useWrite();
  const [f, setF] = useState<Form>(() => toForm(idea, brandId, defaultKind));
  const [full, setFull] = useState(!quick);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setF(toForm(idea, brandId, defaultKind));
      setFull(!quick);
      setError(null);
    }
    // Reset only when the dialog opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, idea?.id]);

  const set = <K extends keyof Form>(k: K, v: Form[K]) => setF((p) => ({ ...p, [k]: v }));

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const url = f.sourceUrl.trim();
    if (url && !isSafeUrl(url)) {
      setError("Enter a full web address starting with https:// or http://.");
      return;
    }
    if (f.kind === "url" && !url) {
      setError("Add the link you want to save.");
      return;
    }
    const title = f.title.trim() || (f.kind === "url" ? url : "");
    if (!title) {
      setError("Give this a title.");
      return;
    }
    setError(null);
    const row = {
      organization_id: org.id,
      kind: f.kind,
      title,
      description: f.description.trim() || null,
      brand_id: f.brandId || null,
      niche: f.niche.trim() || null,
      target_audience: f.audience.trim() || null,
      product_types: splitList(f.productTypes),
      tags: splitList(f.tags),
      source_url: url || null,
      research_notes: f.research.trim() || null,
      season: f.season || null,
      priority: f.priority,
      target_launch_date: f.launch || null,
      ...statusPatch(f.status),
    };
    const res = idea
      ? await write(() => supabase.from("ideas").update(row).eq("id", idea.id), "Idea saved")
      : await write(() => supabase.from("ideas").insert(row), f.kind === "idea" ? "Idea captured" : f.kind === "note" ? "Note captured" : "Link captured");
    if (res.ok) onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle className="font-display text-3xl">{idea ? "Edit idea" : quick ? "Quick capture" : "New idea"}</DialogTitle>
          <DialogDescription>{idea ? "Update the details of this entry." : "Save an idea, a note or a link to your Idea Bank."}</DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="space-y-4" noValidate>
          <fieldset>
            <legend className="mb-1.5 text-sm font-medium">Type</legend>
            <div className="inline-flex rounded-md border p-0.5">
              {KINDS.map((k) => (
                <button
                  key={k.value}
                  type="button"
                  aria-pressed={f.kind === k.value}
                  onClick={() => set("kind", k.value)}
                  className={`rounded px-3 py-1.5 text-sm ${f.kind === k.value ? "bg-primary text-primary-foreground" : "text-foreground hover:bg-muted"}`}
                >
                  {k.label}
                </button>
              ))}
            </div>
          </fieldset>
          {f.kind === "url" ? (
            <Field label="Link">{(id) => <Input id={id} type="url" inputMode="url" placeholder="https://" value={f.sourceUrl} onChange={(e) => set("sourceUrl", e.target.value)} />}</Field>
          ) : null}
          <Field label={f.kind === "url" ? "Title (optional)" : "Title"}>{(id) => <Input id={id} value={f.title} onChange={(e) => set("title", e.target.value)} autoFocus={f.kind !== "url"} />}</Field>
          <Field label={f.kind === "note" ? "Note" : "Description"}>{(id) => <Textarea id={id} rows={3} value={f.description} onChange={(e) => set("description", e.target.value)} />}</Field>
          <Field label="Brand">
            {(id) => (
              <NativeSelect id={id} value={f.brandId} onChange={(e) => set("brandId", e.target.value)}>
                <option value="">No brand</option>
                {brands.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name}
                  </option>
                ))}
              </NativeSelect>
            )}
          </Field>
          {full ? (
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Niche">{(id) => <Input id={id} value={f.niche} onChange={(e) => set("niche", e.target.value)} />}</Field>
              <Field label="Target audience">{(id) => <Input id={id} value={f.audience} onChange={(e) => set("audience", e.target.value)} />}</Field>
              <Field label="Product types" hint="Separate with commas.">{(id) => <Input id={id} value={f.productTypes} placeholder="Printable, Mug" onChange={(e) => set("productTypes", e.target.value)} />}</Field>
              <Field label="Tags" hint="Separate with commas.">{(id) => <Input id={id} value={f.tags} onChange={(e) => set("tags", e.target.value)} />}</Field>
              {f.kind !== "url" ? (
                <Field label="Source link" className="sm:col-span-2">{(id) => <Input id={id} type="url" inputMode="url" placeholder="https://" value={f.sourceUrl} onChange={(e) => set("sourceUrl", e.target.value)} />}</Field>
              ) : null}
              <Field label="Research notes" className="sm:col-span-2">{(id) => <Textarea id={id} rows={3} value={f.research} onChange={(e) => set("research", e.target.value)} />}</Field>
              <Field label="Season">
                {(id) => (
                  <NativeSelect id={id} value={f.season} onChange={(e) => set("season", e.target.value)}>
                    <option value="">Not set</option>
                    {SEASONS.map((s) => (
                      <option key={s}>{s}</option>
                    ))}
                  </NativeSelect>
                )}
              </Field>
              <Field label="Priority">
                {(id) => (
                  <NativeSelect id={id} value={f.priority} onChange={(e) => set("priority", e.target.value)}>
                    {PRIORITIES.map((p) => (
                      <option key={p} value={p}>
                        {p[0]?.toUpperCase()}
                        {p.slice(1)}
                      </option>
                    ))}
                  </NativeSelect>
                )}
              </Field>
              <Field label="Status">
                {(id) => (
                  <NativeSelect id={id} value={f.status} onChange={(e) => set("status", e.target.value as PipelineStatus)}>
                    {PIPELINE.map((p) => (
                      <option key={p.value} value={p.value}>
                        {p.label}
                      </option>
                    ))}
                  </NativeSelect>
                )}
              </Field>
              <Field label="Target launch date">{(id) => <Input id={id} type="date" value={f.launch} onChange={(e) => set("launch", e.target.value)} />}</Field>
            </div>
          ) : (
            <Button type="button" variant="link" className="h-auto p-0" onClick={() => setFull(true)}>
              Add more details
            </Button>
          )}
          {error ? (
            <p role="alert" className="text-sm text-destructive">
              {error}
            </p>
          ) : null}
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={pending}>
              {pending ? "Saving…" : idea ? "Save changes" : "Save"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
