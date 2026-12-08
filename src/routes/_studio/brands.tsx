import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { ExternalLink, Pencil, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { supabase } from "@/integrations/supabase/client";
import { ConfirmButton, Cover, EmptyState, Field, ListEditor, NativeSelect, PageHeader, SampleBadge, SwatchEditor } from "@/components/studio/ui";
import { pageHead } from "@/lib/head";
import { useCollections, useIdeas, useWrite } from "@/lib/studio-data";
import { isSafeUrl, normalizeHex, parseSwatches, type Brand, type Swatch } from "@/lib/studio";
import { useWorkspace } from "@/lib/workspace";

export const Route = createFileRoute("/_studio/brands")({
  head: () => pageHead("Brands & settings", "Edit brand profiles, palettes and fonts, and manage your workspace and sample data."),
  component: Brands,
});

const SHOP_TYPES = ["Digital products", "Print on demand", "Both", "Other"];

function BrandDialog({ open, brand, onClose }: { open: boolean; brand: Brand | null; onClose: () => void }) {
  const { org, brandId, setBrandId } = useWorkspace();
  const { write, pending } = useWrite();
  const [name, setName] = useState("");
  const [tagline, setTagline] = useState("");
  const [description, setDescription] = useState("");
  const [shopType, setShopType] = useState("");
  const [shopUrl, setShopUrl] = useState("");
  const [audience, setAudience] = useState("");
  const [voice, setVoice] = useState("");
  const [fonts, setFonts] = useState<string[]>([]);
  const [palette, setPalette] = useState<Swatch[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setName(brand?.name ?? "");
      setTagline(brand?.tagline ?? "");
      setDescription(brand?.description ?? "");
      setShopType(brand?.shop_type ?? "");
      setShopUrl(brand?.shop_url ?? "");
      setAudience(brand?.target_audience ?? "");
      setVoice(brand?.brand_voice ?? "");
      setFonts(brand?.fonts ?? []);
      setPalette(parseSwatches(brand?.palette));
      setError(null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, brand?.id]);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return setError("Give the brand a name.");
    if (shopUrl.trim() && !isSafeUrl(shopUrl.trim())) return setError("Enter the shop link as a full web address starting with https://.");
    if (palette.some((c) => !normalizeHex(c.hex))) return setError("Fix the highlighted color code first.");
    setError(null);
    const row = {
      name: name.trim(),
      tagline: tagline.trim() || null,
      description: description.trim() || null,
      shop_type: shopType || null,
      shop_url: shopUrl.trim() || null,
      target_audience: audience.trim() || null,
      brand_voice: voice.trim() || null,
      fonts,
      palette: palette.map((c) => ({ name: c.name.trim(), hex: normalizeHex(c.hex) ?? c.hex })),
    };
    const res = brand ? await write(() => supabase.from("brands").update(row).eq("id", brand.id), "Brand saved") : await write(() => supabase.from("brands").insert({ ...row, organization_id: org.id }), "Brand created");
    if (res.ok) onClose();
  };

  const remove = async () => {
    if (!brand) return;
    const res = await write(() => supabase.from("brands").delete().eq("id", brand.id), "Brand deleted");
    if (res.ok) {
      if (brandId === brand.id) setBrandId(null);
      onClose();
    }
  };

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle className="font-display text-3xl">{brand ? "Edit brand" : "New brand"}</DialogTitle>
          <DialogDescription>A brand profile keeps your voice, audience, palette and fonts in one place.</DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="space-y-4" noValidate>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Brand name">{(id) => <Input id={id} value={name} onChange={(e) => setName(e.target.value)} />}</Field>
            <Field label="Tagline">{(id) => <Input id={id} value={tagline} onChange={(e) => setTagline(e.target.value)} />}</Field>
            <Field label="Shop type">
              {(id) => (
                <NativeSelect id={id} value={shopType} onChange={(e) => setShopType(e.target.value)}>
                  <option value="">Not set</option>
                  {[...new Set([...SHOP_TYPES, ...(shopType ? [shopType] : [])])].map((s) => (
                    <option key={s}>{s}</option>
                  ))}
                </NativeSelect>
              )}
            </Field>
            <Field label="Shop link">{(id) => <Input id={id} type="url" inputMode="url" placeholder="https://" value={shopUrl} onChange={(e) => setShopUrl(e.target.value)} />}</Field>
          </div>
          <Field label="Description">{(id) => <Textarea id={id} rows={2} value={description} onChange={(e) => setDescription(e.target.value)} />}</Field>
          <Field label="Target audience">{(id) => <Textarea id={id} rows={2} value={audience} onChange={(e) => setAudience(e.target.value)} />}</Field>
          <Field label="Brand voice">{(id) => <Textarea id={id} rows={2} value={voice} onChange={(e) => setVoice(e.target.value)} />}</Field>
          <ListEditor label="Fonts" items={fonts} onChange={setFonts} placeholder="Cormorant Garamond" />
          <div>
            <p className="mb-2 text-sm font-medium">Palette</p>
            <SwatchEditor swatches={palette} onChange={setPalette} />
          </div>
          {error ? (
            <p role="alert" className="text-sm text-destructive">
              {error}
            </p>
          ) : null}
          <DialogFooter className="gap-2 sm:justify-between">
            {brand ? (
              <ConfirmButton
                trigger={
                  <Button type="button" variant="ghost" className="text-destructive">
                    Delete brand
                  </Button>
                }
                title={`Delete ${brand.name}?`}
                description="Ideas, collections and assets that use this brand are kept, but will no longer have a brand."
                confirmLabel="Delete brand"
                onConfirm={() => void remove()}
              />
            ) : (
              <span />
            )}
            <div className="flex gap-2">
              <Button type="button" variant="outline" onClick={onClose}>
                Cancel
              </Button>
              <Button type="submit" disabled={pending}>
                {pending ? "Saving…" : brand ? "Save brand" : "Create brand"}
              </Button>
            </div>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function Brands() {
  const { org, brands } = useWorkspace();
  const ideas = useIdeas(org.id);
  const collections = useCollections(org.id);
  const { write, pending } = useWrite();
  const [editing, setEditing] = useState<Brand | null>(null);
  const [open, setOpen] = useState(false);
  const [wsName, setWsName] = useState(org.name);
  const isOwner = org.role === "owner";
  const hasSample = brands.some((b) => b.is_sample) || (ideas.data ?? []).some((i) => i.is_sample) || (collections.data ?? []).some((c) => c.is_sample);

  return (
    <>
      <PageHeader
        eyebrow="Settings"
        title="Brands & settings"
        description="Brand profiles feed the brand switcher in the sidebar."
        actions={
          <Button
            onClick={() => {
              setEditing(null);
              setOpen(true);
            }}
          >
            <Plus className="size-4" aria-hidden /> New brand
          </Button>
        }
      />
      {brands.length === 0 ? (
        <EmptyState
          title="No brands yet"
          description="Add a brand to keep its voice, audience, palette and fonts together, and to filter the studio by brand."
          action={
            <Button
              onClick={() => {
                setEditing(null);
                setOpen(true);
              }}
            >
              Create a brand
            </Button>
          }
        />
      ) : (
        <ul className="grid gap-6 lg:grid-cols-2">
          {brands.map((b) => (
            <li key={b.id} className="overflow-hidden rounded-lg border bg-card">
              <Cover colors={parseSwatches(b.palette)} alt={b.name} className="aspect-[6/1]" />
              <div className="p-5">
                <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      {b.shop_type ? <span className="text-xs uppercase tracking-[0.14em] text-muted-foreground">{b.shop_type}</span> : null}
                      {b.is_sample ? <SampleBadge /> : null}
                    </div>
                    <h2 className="mt-1 break-words text-3xl leading-tight">{b.name}</h2>
                    {b.tagline ? <p className="text-sm text-muted-foreground">{b.tagline}</p> : null}
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    aria-label={`Edit ${b.name}`}
                    onClick={() => {
                      setEditing(b);
                      setOpen(true);
                    }}
                  >
                    <Pencil className="size-3.5" aria-hidden /> Edit
                  </Button>
                </div>
                {b.description ? <p className="mt-3 text-sm">{b.description}</p> : null}
                <dl className="mt-3 space-y-1 text-sm">
                  {b.target_audience ? (
                    <div>
                      <dt className="inline text-muted-foreground">Audience: </dt>
                      <dd className="inline">{b.target_audience}</dd>
                    </div>
                  ) : null}
                  {b.brand_voice ? (
                    <div>
                      <dt className="inline text-muted-foreground">Voice: </dt>
                      <dd className="inline">{b.brand_voice}</dd>
                    </div>
                  ) : null}
                  {b.fonts.length > 0 ? (
                    <div>
                      <dt className="inline text-muted-foreground">Fonts: </dt>
                      <dd className="inline">{b.fonts.join(", ")}</dd>
                    </div>
                  ) : null}
                </dl>
                {b.shop_url && isSafeUrl(b.shop_url) ? (
                  <a href={b.shop_url} target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex max-w-full items-center gap-1 text-sm text-primary hover:underline">
                    <ExternalLink className="size-3.5 shrink-0" aria-hidden />
                    <span className="truncate">{b.shop_url}</span>
                  </a>
                ) : null}
              </div>
            </li>
          ))}
        </ul>
      )}

      <section className="mt-10 rounded-lg border bg-card p-5 sm:p-7">
        <h2 className="text-3xl">Workspace</h2>
        <form
          className="mt-4 grid max-w-xl gap-2 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end"
          onSubmit={(e) => {
            e.preventDefault();
            if (wsName.trim()) void write(() => supabase.from("organizations").update({ name: wsName.trim() }).eq("id", org.id), "Workspace renamed");
          }}
        >
          <Field label="Workspace name" {...(isOwner ? {} : { hint: "Only the workspace owner can rename it." })}>
            {(id) => <Input id={id} value={wsName} onChange={(e) => setWsName(e.target.value)} disabled={!isOwner} maxLength={80} />}
          </Field>
          <Button type="submit" variant="outline" disabled={!isOwner || pending || !wsName.trim() || wsName.trim() === org.name}>
            Rename
          </Button>
        </form>
        <p className="mt-3 text-sm text-muted-foreground">Your role: {isOwner ? "Owner" : "Editor"}. Inviting other members isn't available yet.</p>

        <h3 className="mt-8 text-2xl">Sample data</h3>
        <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
          Optional examples to explore the studio: two brands and the Pet Portrait Social, Home Barista Lab and Mahjong Social Club collections. Everything is marked “Sample”, uses color placeholders instead of images, and contains no sales or shop figures.
        </p>
        <div className="mt-4">
          {hasSample ? (
            <ConfirmButton
              trigger={
                <Button variant="outline" disabled={pending}>
                  Remove sample data
                </Button>
              }
              title="Remove all sample data?"
              description="Sample brands, ideas and collections are deleted, including any edits you made to them. Your own records are not touched."
              confirmLabel="Remove sample data"
              onConfirm={() => void write(() => supabase.rpc("remove_sample_data", { _org: org.id }), "Sample data removed")}
            />
          ) : (
            <Button variant="outline" disabled={pending} onClick={() => void write(() => supabase.rpc("seed_sample_data", { _org: org.id }), "Sample data added")}>
              {pending ? "Adding…" : "Add sample data"}
            </Button>
          )}
        </div>
      </section>
      <BrandDialog open={open} brand={editing} onClose={() => setOpen(false)} />
    </>
  );
}
