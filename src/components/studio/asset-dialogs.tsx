import { useEffect, useState, type FormEvent } from "react";
import { ExternalLink, FileText, Link2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { supabase } from "@/integrations/supabase/client";
import { BUCKET, useCollections, useWrite, type AssetRow } from "@/lib/studio-data";
import { useWorkspace } from "@/lib/workspace";
import { MAX_UPLOAD_BYTES, formatBytes, formatDate, isImage, isSafeUrl, safeFileName, splitList } from "@/lib/studio";
import { Chip, ConfirmButton, Field, NativeSelect } from "./ui";

export const LINK_SOURCES = ["Canva", "Google Drive", "Other"];

function CollectionChecks({ value, onChange }: { value: string[]; onChange: (v: string[]) => void }) {
  const { org } = useWorkspace();
  const collections = useCollections(org.id);
  const list = collections.data ?? [];
  if (list.length === 0) return <p className="text-sm text-muted-foreground">No collections yet.</p>;
  return (
    <div className="max-h-36 space-y-1 overflow-y-auto rounded-md border p-2">
      {list.map((c) => (
        <label key={c.id} className="flex items-center gap-2 text-sm">
          <input type="checkbox" className="size-4 accent-primary" checked={value.includes(c.id)} onChange={(e) => onChange(e.target.checked ? [...value, c.id] : value.filter((v) => v !== c.id))} />
          <span className="min-w-0 truncate">{c.name}</span>
        </label>
      ))}
    </div>
  );
}

export function AssetPreview({ asset, url, className }: { asset: AssetRow; url?: string | undefined; className?: string }) {
  if (asset.kind === "file" && isImage(asset.mime_type) && url) {
    return <img src={url} alt={asset.title} loading="lazy" className={`aspect-square w-full object-cover ${className ?? ""}`} />;
  }
  const Icon = asset.kind === "link" ? Link2 : FileText;
  return (
    <div className={`flex aspect-square w-full flex-col items-center justify-center gap-2 bg-muted text-muted-foreground ${className ?? ""}`}>
      <Icon className="size-8" aria-hidden />
      <span className="px-3 text-center text-xs">{asset.kind === "link" ? (asset.link_source ?? "Link") : (asset.mime_type ?? "File")}</span>
    </div>
  );
}

export function AssetCreateDialog({ open, onOpenChange, collectionId, reference = false }: { open: boolean; onOpenChange: (o: boolean) => void; collectionId?: string; reference?: boolean }) {
  const { org, brands, brandId } = useWorkspace();
  const { write, pending } = useWrite();
  const [mode, setMode] = useState<"file" | "link">("file");
  const [files, setFiles] = useState<File[]>([]);
  const [title, setTitle] = useState("");
  const [url, setUrl] = useState("");
  const [source, setSource] = useState("Canva");
  const [tags, setTags] = useState("");
  const [notes, setNotes] = useState("");
  const [brand, setBrand] = useState("");
  const [cols, setCols] = useState<string[]>([]);
  const [isRef, setIsRef] = useState(reference);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setMode("file");
      setFiles([]);
      setTitle("");
      setUrl("");
      setTags("");
      setNotes("");
      setBrand(brandId ?? "");
      setCols(collectionId ? [collectionId] : []);
      setIsRef(reference);
      setError(null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const link = async (assetId: string) => {
    if (cols.length === 0) return { data: null, error: null };
    return supabase.from("asset_collections").insert(cols.map((c) => ({ asset_id: assetId, collection_id: c, organization_id: org.id })));
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    const base = { organization_id: org.id, brand_id: brand || null, tags: splitList(tags), notes: notes.trim() || null, is_reference: isRef };
    if (mode === "link") {
      const u = url.trim();
      if (!isSafeUrl(u)) return setError("Enter a full web address starting with https:// or http://.");
      const res = await write(async () => {
        const ins = await supabase
          .from("assets")
          .insert({ ...base, kind: "link", title: title.trim() || u, external_url: u, link_source: source })
          .select("id")
          .single();
        if (ins.error) return ins;
        return link(ins.data.id);
      }, "Link added");
      if (res.ok) onOpenChange(false);
      return;
    }
    if (files.length === 0) return setError("Choose at least one file.");
    const tooBig = files.find((f) => f.size > MAX_UPLOAD_BYTES);
    if (tooBig) return setError(`${tooBig.name} is larger than 25 MB.`);
    const res = await write(async () => {
      for (const file of files) {
        const path = `${org.id}/${crypto.randomUUID()}/${safeFileName(file.name)}`;
        const up = await supabase.storage.from(BUCKET).upload(path, file, { contentType: file.type || "application/octet-stream" });
        if (up.error) return up;
        const ins = await supabase
          .from("assets")
          .insert({ ...base, kind: "file", title: files.length === 1 && title.trim() ? title.trim() : file.name, storage_path: path, file_name: file.name, mime_type: file.type || null, size_bytes: file.size })
          .select("id")
          .single();
        if (ins.error) {
          await supabase.storage.from(BUCKET).remove([path]);
          return ins;
        }
        const l = await link(ins.data.id);
        if (l.error) return l;
      }
      return { data: null, error: null };
    }, files.length === 1 ? "File uploaded" : `${files.length} files uploaded`);
    if (res.ok) onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-xl">
        <DialogHeader>
          <DialogTitle className="font-display text-3xl">{reference ? "Add reference" : "Add asset"}</DialogTitle>
          <DialogDescription>Upload original files (up to 25 MB each) or save a link to Canva, Google Drive or anywhere else. Files stay private to your workspace.</DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="space-y-4" noValidate>
          <div className="inline-flex rounded-md border p-0.5">
            {(["file", "link"] as const).map((m) => (
              <button key={m} type="button" aria-pressed={mode === m} onClick={() => setMode(m)} className={`rounded px-3 py-1.5 text-sm ${mode === m ? "bg-primary text-primary-foreground" : "hover:bg-muted"}`}>
                {m === "file" ? "Upload files" : "Save a link"}
              </button>
            ))}
          </div>
          {mode === "file" ? (
            <Field label="Files" hint={files.length > 0 ? files.map((f) => `${f.name} (${formatBytes(f.size)})`).join(", ") : "Images preview in the library; other files keep their original format."}>
              {(id) => <Input id={id} type="file" multiple onChange={(e) => setFiles(Array.from(e.target.files ?? []))} />}
            </Field>
          ) : (
            <div className="grid gap-4 sm:grid-cols-[1fr_10rem]">
              <Field label="Link">{(id) => <Input id={id} type="url" inputMode="url" placeholder="https://" value={url} onChange={(e) => setUrl(e.target.value)} />}</Field>
              <Field label="Source">
                {(id) => (
                  <NativeSelect id={id} value={source} onChange={(e) => setSource(e.target.value)}>
                    {LINK_SOURCES.map((s) => (
                      <option key={s}>{s}</option>
                    ))}
                  </NativeSelect>
                )}
              </Field>
            </div>
          )}
          <Field label="Title" hint={mode === "file" ? "Leave empty to use the file name." : "Leave empty to use the link."}>{(id) => <Input id={id} value={title} onChange={(e) => setTitle(e.target.value)} />}</Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Tags" hint="Separate with commas.">{(id) => <Input id={id} value={tags} onChange={(e) => setTags(e.target.value)} />}</Field>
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
          </div>
          <fieldset>
            <legend className="mb-1.5 text-sm font-medium">Collections</legend>
            <CollectionChecks value={cols} onChange={setCols} />
          </fieldset>
          <Field label="Notes">{(id) => <Textarea id={id} rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} />}</Field>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" className="size-4 accent-primary" checked={isRef} onChange={(e) => setIsRef(e.target.checked)} />
            This is a moodboard or inspiration reference
          </label>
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
              {pending ? "Saving…" : mode === "file" ? "Upload" : "Save link"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export function AssetEditDialog({ asset, url, onClose }: { asset: AssetRow | null; url?: string | undefined; onClose: () => void }) {
  const { org, brands } = useWorkspace();
  const { write, pending } = useWrite();
  const [title, setTitle] = useState("");
  const [tags, setTags] = useState("");
  const [notes, setNotes] = useState("");
  const [brand, setBrand] = useState("");
  const [cols, setCols] = useState<string[]>([]);
  const [isRef, setIsRef] = useState(false);
  const [link, setLink] = useState("");
  const [source, setSource] = useState("Other");

  useEffect(() => {
    if (asset) {
      setTitle(asset.title);
      setTags(asset.tags.join(", "));
      setNotes(asset.notes ?? "");
      setBrand(asset.brand_id ?? "");
      setCols(asset.asset_collections.map((a) => a.collection_id));
      setIsRef(asset.is_reference);
      setLink(asset.external_url ?? "");
      setSource(asset.link_source ?? "Other");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [asset?.id]);

  if (!asset) return null;
  const href = asset.kind === "link" ? asset.external_url : url;

  const save = async (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return void toast.error("Give this asset a title.");
    if (asset.kind === "link" && !isSafeUrl(link.trim())) return void toast.error("Enter a full web address starting with https:// or http://.");
    const res = await write(async () => {
      const up = await supabase
        .from("assets")
        .update({
          title: title.trim(),
          tags: splitList(tags),
          notes: notes.trim() || null,
          brand_id: brand || null,
          is_reference: isRef,
          ...(asset.kind === "link" ? { external_url: link.trim(), link_source: source } : {}),
        })
        .eq("id", asset.id);
      if (up.error) return up;
      const current = asset.asset_collections.map((a) => a.collection_id);
      const remove = current.filter((c) => !cols.includes(c));
      const add = cols.filter((c) => !current.includes(c));
      if (remove.length > 0) {
        const del = await supabase.from("asset_collections").delete().eq("asset_id", asset.id).in("collection_id", remove);
        if (del.error) return del;
      }
      if (add.length > 0) {
        return supabase.from("asset_collections").insert(add.map((c) => ({ asset_id: asset.id, collection_id: c, organization_id: org.id })));
      }
      return up;
    }, "Asset saved");
    if (res.ok) onClose();
  };

  const remove = async () => {
    const res = await write(async () => {
      const del = await supabase.from("assets").delete().eq("id", asset.id);
      if (del.error) return del;
      if (asset.storage_path) return supabase.storage.from(BUCKET).remove([asset.storage_path]);
      return del;
    }, "Asset deleted");
    if (res.ok) onClose();
  };

  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-3xl">
        <DialogHeader>
          <DialogTitle className="font-display text-3xl">Asset details</DialogTitle>
          <DialogDescription>
            {asset.kind === "file" ? `${asset.file_name ?? "File"}${asset.size_bytes ? ` · ${formatBytes(asset.size_bytes)}` : ""}` : (asset.link_source ?? "Link")} · added {formatDate(asset.created_at)}
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-6 md:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
          <div className="space-y-3">
            <div className="overflow-hidden rounded-md border">
              {asset.kind === "file" && isImage(asset.mime_type) && url ? <img src={url} alt={asset.title} className="max-h-96 w-full object-contain" /> : <AssetPreview asset={asset} url={url} />}
            </div>
            {href ? (
              <Button asChild variant="outline" className="w-full">
                <a href={href} target="_blank" rel="noopener noreferrer">
                  <ExternalLink className="size-4" aria-hidden /> {asset.kind === "link" ? "Open link" : "Open original file"}
                </a>
              </Button>
            ) : (
              <p className="text-sm text-muted-foreground">The file link is still being prepared.</p>
            )}
            {asset.is_sample ? <Chip>Sample</Chip> : null}
          </div>
          <form onSubmit={save} className="space-y-4">
            <Field label="Title">{(id) => <Input id={id} value={title} onChange={(e) => setTitle(e.target.value)} />}</Field>
            {asset.kind === "link" ? (
              <div className="grid gap-4 sm:grid-cols-[1fr_9rem]">
                <Field label="Link">{(id) => <Input id={id} type="url" value={link} onChange={(e) => setLink(e.target.value)} />}</Field>
                <Field label="Source">
                  {(id) => (
                    <NativeSelect id={id} value={source} onChange={(e) => setSource(e.target.value)}>
                      {LINK_SOURCES.map((s) => (
                        <option key={s}>{s}</option>
                      ))}
                    </NativeSelect>
                  )}
                </Field>
              </div>
            ) : null}
            <Field label="Tags" hint="Separate with commas.">{(id) => <Input id={id} value={tags} onChange={(e) => setTags(e.target.value)} />}</Field>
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
            <fieldset>
              <legend className="mb-1.5 text-sm font-medium">Collections</legend>
              <CollectionChecks value={cols} onChange={setCols} />
            </fieldset>
            <Field label="Notes">{(id) => <Textarea id={id} rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} />}</Field>
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" className="size-4 accent-primary" checked={isRef} onChange={(e) => setIsRef(e.target.checked)} />
              Moodboard or inspiration reference
            </label>
            <DialogFooter className="gap-2 sm:justify-between">
              <ConfirmButton
                trigger={
                  <Button type="button" variant="ghost" className="text-destructive">
                    Delete
                  </Button>
                }
                title="Delete this asset?"
                description={asset.kind === "file" ? "The original file will be removed from your workspace. This can't be undone." : "The saved link will be removed. This can't be undone."}
                confirmLabel="Delete asset"
                onConfirm={() => void remove()}
              />
              <Button type="submit" disabled={pending}>
                {pending ? "Saving…" : "Save changes"}
              </Button>
            </DialogFooter>
          </form>
        </div>
      </DialogContent>
    </Dialog>
  );
}
