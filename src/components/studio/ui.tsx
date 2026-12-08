import { useId, useState, type ReactNode, type SelectHTMLAttributes } from "react";
import { AlertTriangle, Check, Copy, Plus, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { cn } from "@/lib/utils";
import { normalizeHex, statusLabel, type PipelineStatus, type Swatch } from "@/lib/studio";

export function PageHeader({ eyebrow, title, description, actions }: { eyebrow?: string; title: string; description?: string; actions?: ReactNode }) {
  return (
    <header className="mb-8 flex flex-col gap-4 border-b pb-6 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        {eyebrow ? <p className="mb-1 text-xs font-medium uppercase tracking-[0.18em] text-muted-foreground">{eyebrow}</p> : null}
        <h1 className="text-4xl leading-tight text-foreground sm:text-5xl">{title}</h1>
        {description ? <p className="mt-2 max-w-2xl text-sm text-muted-foreground">{description}</p> : null}
      </div>
      {actions ? <div className="flex shrink-0 flex-wrap gap-2">{actions}</div> : null}
    </header>
  );
}

export function EmptyState({ title, description, action }: { title: string; description: string; action?: ReactNode }) {
  return (
    <div className="rounded-lg border border-dashed bg-card px-6 py-14 text-center">
      <h2 className="text-2xl">{title}</h2>
      <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">{description}</p>
      {action ? <div className="mt-5 flex justify-center">{action}</div> : null}
    </div>
  );
}

export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div role="alert" className="flex flex-col items-start gap-3 rounded-lg border border-destructive/40 bg-card p-5 sm:flex-row sm:items-center">
      <AlertTriangle className="size-5 shrink-0 text-destructive" aria-hidden />
      <div className="min-w-0 flex-1">
        <p className="font-medium">This didn't load</p>
        <p className="text-sm text-muted-foreground">{message}</p>
      </div>
      {onRetry ? (
        <Button variant="outline" size="sm" onClick={onRetry}>
          Try again
        </Button>
      ) : null}
    </div>
  );
}

export function LoadingGrid({ count = 6, className }: { count?: number; className?: string }) {
  return (
    <div role="status" aria-label="Loading" className={cn("grid gap-5 sm:grid-cols-2 xl:grid-cols-3", className)}>
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="h-40 animate-pulse rounded-lg bg-muted" />
      ))}
    </div>
  );
}

export function Field({ label, hint, error, children, className }: { label: string; hint?: string; error?: string | null; children: (id: string) => ReactNode; className?: string }) {
  const id = useId();
  return (
    <div className={cn("space-y-1.5", className)}>
      <Label htmlFor={id} className="block">
        {label}
      </Label>
      {children(id)}
      {error ? <p className="text-xs text-destructive">{error}</p> : hint ? <p className="text-xs text-muted-foreground">{hint}</p> : null}
    </div>
  );
}

export function NativeSelect({ className, ...props }: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      {...props}
      className={cn(
        "h-9 w-full rounded-md border border-input bg-card px-3 text-sm text-foreground shadow-xs focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:opacity-50",
        className,
      )}
    />
  );
}

const STATUS_TONE: Record<PipelineStatus, string> = {
  captured: "bg-muted text-foreground",
  research: "bg-dusty/50 text-foreground",
  planning: "bg-dusty/80 text-foreground",
  design: "bg-terracotta/50 text-foreground",
  qa: "bg-terracotta/80 text-foreground",
  listing_prep: "bg-sage/60 text-foreground",
  published: "bg-primary text-primary-foreground",
  archived: "border bg-transparent text-muted-foreground",
};

export function StatusBadge({ status }: { status: PipelineStatus }) {
  return <span className={cn("inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium", STATUS_TONE[status])}>{statusLabel(status)}</span>;
}

export function SampleBadge() {
  return <span className="inline-flex items-center rounded-full border border-terracotta px-2 py-0.5 text-[11px] font-medium uppercase tracking-wide text-foreground">Sample</span>;
}

export function Chip({ children, onRemove, label }: { children: ReactNode; onRemove?: () => void; label?: string }) {
  return (
    <span className="inline-flex max-w-full items-center gap-1 rounded-full bg-secondary px-2.5 py-0.5 text-xs text-secondary-foreground">
      <span className="min-w-0 break-words">{children}</span>
      {onRemove ? (
        <button type="button" onClick={onRemove} aria-label={`Remove ${label ?? ""}`.trim()} className="shrink-0 rounded-full p-0.5 hover:bg-foreground/10">
          <X className="size-3" aria-hidden />
        </button>
      ) : null}
    </span>
  );
}

export function ConfirmButton({ trigger, title, description, confirmLabel, onConfirm }: { trigger: ReactNode; title: string; description: string; confirmLabel: string; onConfirm: () => void }) {
  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>{trigger}</AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          <AlertDialogDescription>{description}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction onClick={onConfirm}>{confirmLabel}</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

/** Editable list of short text entries (fonts, motifs, phrases, prompts). */
export function ListEditor({ label, items, onChange, placeholder, block }: { label: string; items: string[]; onChange: (next: string[]) => void; placeholder?: string; block?: boolean }) {
  const [draft, setDraft] = useState("");
  const id = useId();
  const add = () => {
    const v = draft.trim();
    if (!v) return;
    if (!items.includes(v)) onChange([...items, v]);
    setDraft("");
  };
  return (
    <div className="space-y-2">
      <Label htmlFor={id}>{label}</Label>
      {items.length > 0 ? (
        block ? (
          <ul className="space-y-1.5">
            {items.map((it) => (
              <li key={it} className="flex items-start gap-2 rounded-md border bg-card px-3 py-2 text-sm">
                <span className="min-w-0 flex-1 break-words">{it}</span>
                <button type="button" aria-label={`Remove ${it}`} onClick={() => onChange(items.filter((x) => x !== it))} className="shrink-0 rounded p-1 text-muted-foreground hover:bg-muted">
                  <X className="size-3.5" aria-hidden />
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <div className="flex flex-wrap gap-1.5">
            {items.map((it) => (
              <Chip key={it} label={it} onRemove={() => onChange(items.filter((x) => x !== it))}>
                {it}
              </Chip>
            ))}
          </div>
        )
      ) : null}
      <div className="flex gap-2">
        <Input
          id={id}
          value={draft}
          placeholder={placeholder}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              add();
            }
          }}
        />
        <Button type="button" variant="outline" size="sm" className="h-9 shrink-0" onClick={add} aria-label={`Add to ${label}`}>
          <Plus className="size-4" aria-hidden /> Add
        </Button>
      </div>
    </div>
  );
}

function SwatchRow({ swatch, onChange, onRemove }: { swatch: Swatch; onChange: (s: Swatch) => void; onRemove: () => void }) {
  const [hexText, setHexText] = useState(swatch.hex);
  const [copied, setCopied] = useState(false);
  const valid = normalizeHex(hexText);
  const commit = () => {
    if (valid) {
      setHexText(valid);
      if (valid !== swatch.hex) onChange({ ...swatch, hex: valid });
    }
  };
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(swatch.hex);
      setCopied(true);
      toast.success(`Copied ${swatch.hex}`);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      toast.error("Copying isn't available in this browser.");
    }
  };
  return (
    <li className="flex flex-wrap items-center gap-2 rounded-md border bg-card p-2">
      <input
        type="color"
        aria-label={`Pick color for ${swatch.name || swatch.hex}`}
        value={normalizeHex(swatch.hex) ?? "#000000"}
        onChange={(e) => {
          const v = e.target.value.toUpperCase();
          setHexText(v);
          onChange({ ...swatch, hex: v });
        }}
        className="size-9 shrink-0 cursor-pointer rounded border bg-transparent p-0.5"
      />
      <Input aria-label="Color name" value={swatch.name} placeholder="Name" onChange={(e) => onChange({ ...swatch, name: e.target.value })} className="h-9 min-w-0 flex-1 basis-28" />
      <Input
        aria-label="Hex code"
        aria-invalid={!valid}
        value={hexText}
        onChange={(e) => setHexText(e.target.value)}
        onBlur={commit}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            commit();
          }
        }}
        className={cn("h-9 w-28 shrink-0 font-mono uppercase", !valid && "border-destructive")}
      />
      <Button type="button" variant="ghost" size="icon" className="size-9 shrink-0" onClick={copy} aria-label={`Copy ${swatch.hex}`}>
        {copied ? <Check className="size-4" aria-hidden /> : <Copy className="size-4" aria-hidden />}
      </Button>
      <Button type="button" variant="ghost" size="icon" className="size-9 shrink-0" onClick={onRemove} aria-label={`Remove ${swatch.name || swatch.hex}`}>
        <X className="size-4" aria-hidden />
      </Button>
      {!valid ? <p className="w-full text-xs text-destructive">Enter a hex code like #A7B5A0.</p> : null}
    </li>
  );
}

export function SwatchEditor({ swatches, onChange }: { swatches: Swatch[]; onChange: (next: Swatch[]) => void }) {
  // Rows are keyed by position plus a revision so a removed row doesn't leave stale text behind.
  const [rev, setRev] = useState(0);
  return (
    <div className="space-y-2">
      {swatches.length > 0 ? (
        <div className="flex h-14 overflow-hidden rounded-md border" aria-hidden>
          {swatches.map((s, i) => (
            <div key={i} className="flex-1" style={{ backgroundColor: normalizeHex(s.hex) ?? "transparent" }} />
          ))}
        </div>
      ) : (
        <p className="text-sm text-muted-foreground">No colors yet.</p>
      )}
      <ul className="space-y-2">
        {swatches.map((s, i) => (
          <SwatchRow
            key={`${rev}-${i}`}
            swatch={s}
            onChange={(next) => onChange(swatches.map((x, j) => (j === i ? next : x)))}
            onRemove={() => {
              onChange(swatches.filter((_, j) => j !== i));
              setRev((r) => r + 1);
            }}
          />
        ))}
      </ul>
      <Button type="button" variant="outline" size="sm" onClick={() => onChange([...swatches, { name: "", hex: "#A7B5A0" }])}>
        <Plus className="size-4" aria-hidden /> Add color
      </Button>
    </div>
  );
}

/** Image-first cover: a real uploaded image when there is one, otherwise the collection's own palette. */
export function Cover({ imageUrl, colors, fallback, alt, className }: { imageUrl?: string | undefined; colors: Swatch[]; fallback?: string | null; alt: string; className?: string }) {
  if (imageUrl) {
    return <img src={imageUrl} alt={alt} loading="lazy" className={cn("aspect-[4/3] w-full object-cover", className)} />;
  }
  const hexes = colors.map((c) => normalizeHex(c.hex)).filter((h): h is string => !!h);
  const list = hexes.length > 0 ? hexes : [normalizeHex(fallback ?? "") ?? "#A7B5A0"];
  return (
    <div role="img" aria-label={`${alt} color palette`} className={cn("flex aspect-[4/3] w-full", className)}>
      {list.map((h, i) => (
        <div key={i} className="flex-1" style={{ backgroundColor: h }} />
      ))}
    </div>
  );
}
