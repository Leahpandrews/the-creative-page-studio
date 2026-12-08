import { createContext, useContext, useState, type ReactNode } from "react";
import { Link, useRouter } from "@tanstack/react-router";
import { Boxes, Columns3, FolderOpen, Images, LayoutDashboard, Lightbulb, LogOut, Menu, Plus, Sparkles, UserRound } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { lovable } from "@/integrations/lovable-client";
import { useWorkspace } from "@/lib/workspace";
import { IdeaDialog } from "./idea-dialog";

const NAV = [
  { to: "/dashboard", label: "Overview", icon: LayoutDashboard },
  { to: "/ideas", label: "Idea Bank", icon: Lightbulb },
  { to: "/collections", label: "Collections", icon: FolderOpen },
  { to: "/pipeline", label: "Pipeline", icon: Columns3 },
  { to: "/assets", label: "Asset Library", icon: Images },
  { to: "/brands", label: "Brands & settings", icon: Boxes },
  { to: "/planned", label: "Planned modules", icon: Sparkles },
] as const;

export type ShellUser = { id: string; email?: string | undefined; name?: string | undefined; image?: string | null | undefined };

const CaptureCtx = createContext<() => void>(() => undefined);
export const useQuickCapture = () => useContext(CaptureCtx);

function SidebarBody({ user, onNavigate, onCapture }: { user: ShellUser; onNavigate?: () => void; onCapture: () => void }) {
  const { org, brands, brandId, setBrandId } = useWorkspace();
  const router = useRouter();
  const label = user.name ?? user.email ?? "Signed in";
  return (
    <div className="flex h-full flex-col bg-sidebar text-sidebar-foreground">
      <div className="px-5 pb-4 pt-6">
        <p className="font-display text-2xl font-semibold leading-none tracking-wide">The Creative Page</p>
        <p className="mt-1 text-[11px] uppercase tracking-[0.3em] text-sidebar-foreground/90">Studio</p>
        <p className="mt-3 truncate text-xs text-sidebar-foreground/90" title={org.name}>
          {org.name}
        </p>
      </div>
      <div className="px-4">
        <label htmlFor="brand-switcher" className="mb-1 block text-[11px] uppercase tracking-[0.18em] text-sidebar-foreground/90">
          Brand
        </label>
        <select
          id="brand-switcher"
          value={brandId ?? ""}
          onChange={(e) => setBrandId(e.target.value || null)}
          className="h-9 w-full rounded-md border border-sidebar-border bg-sidebar-accent px-2 text-sm text-sidebar-accent-foreground focus-visible:outline-2 focus-visible:outline-sidebar-ring"
        >
          <option value="">All brands</option>
          {brands.map((b) => (
            <option key={b.id} value={b.id}>
              {b.name}
            </option>
          ))}
        </select>
        <Button
          className="mt-3 w-full bg-sidebar-primary text-sidebar-primary-foreground hover:bg-sidebar-primary/90"
          onClick={() => {
            onNavigate?.();
            onCapture();
          }}
        >
          <Plus className="size-4" aria-hidden /> Quick capture
        </Button>
      </div>
      <nav aria-label="Studio" className="mt-5 flex-1 space-y-0.5 overflow-y-auto px-3">
        {NAV.map((n) => (
          <Link
            key={n.to}
            to={n.to}
            {...(onNavigate ? { onClick: onNavigate } : {})}
            className="flex items-center gap-3 rounded-md px-3 py-2 text-sm text-sidebar-foreground/85 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
            activeProps={{ className: "bg-sidebar-accent text-sidebar-accent-foreground font-medium", "aria-current": "page" }}
          >
            <n.icon className="size-4 shrink-0" aria-hidden />
            {n.label}
          </Link>
        ))}
      </nav>
      <div className="border-t border-sidebar-border p-4">
        <div className="flex items-center gap-2.5">
          {user.image ? (
            <img src={user.image} alt="" className="size-8 shrink-0 rounded-full object-cover" />
          ) : (
            <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-sidebar-accent">
              <UserRound className="size-4" aria-hidden />
            </span>
          )}
          <p className="min-w-0 flex-1 truncate text-sm" title={label}>
            {label}
          </p>
        </div>
        <div className="mt-3 grid grid-cols-2 gap-2">
          <button
            type="button"
            className="rounded-md border border-sidebar-border px-2 py-1.5 text-xs hover:bg-sidebar-accent"
            onClick={() => {
              const { error } = lovable.auth.openAccount({ locale: "en" });
              if (error) toast.error("Your account page isn't available right now.");
            }}
          >
            Manage account
          </button>
          <button
            type="button"
            className="inline-flex items-center justify-center gap-1.5 rounded-md border border-sidebar-border px-2 py-1.5 text-xs hover:bg-sidebar-accent"
            onClick={() => {
              void lovable.auth.signOut({ callbackURL: "/" }).then(({ error }) => {
                if (error) toast.error("Signing out didn't complete. Please try again.");
                else void router.invalidate();
              });
            }}
          >
            <LogOut className="size-3.5" aria-hidden /> Sign out
          </button>
        </div>
      </div>
    </div>
  );
}

export function StudioShell({ user, children }: { user: ShellUser; children: ReactNode }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [captureOpen, setCaptureOpen] = useState(false);
  const openCapture = () => setCaptureOpen(true);
  return (
    <CaptureCtx.Provider value={openCapture}>
      <div className="min-h-screen bg-background lg:pl-64">
        <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 lg:block">
          <SidebarBody user={user} onCapture={openCapture} />
        </aside>
        <div className="sticky top-0 z-20 flex items-center gap-3 border-b bg-sidebar px-4 py-3 text-sidebar-foreground lg:hidden">
          <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
            <SheetTrigger asChild>
              <button type="button" aria-label="Open menu" className="rounded-md p-1.5 hover:bg-sidebar-accent">
                <Menu className="size-5" aria-hidden />
              </button>
            </SheetTrigger>
            <SheetContent side="left" className="w-72 border-0 p-0">
              <SheetTitle className="sr-only">Menu</SheetTitle>
              <SheetDescription className="sr-only">Studio navigation, brand switcher and account</SheetDescription>
              <SidebarBody user={user} onNavigate={() => setMenuOpen(false)} onCapture={openCapture} />
            </SheetContent>
          </Sheet>
          <p className="min-w-0 flex-1 truncate font-display text-xl font-semibold tracking-wide">The Creative Page Studio</p>
          <button type="button" onClick={openCapture} className="inline-flex shrink-0 items-center gap-1 rounded-md bg-sidebar-primary px-2.5 py-1.5 text-sm font-medium text-sidebar-primary-foreground">
            <Plus className="size-4" aria-hidden /> Capture
          </button>
        </div>
        <main className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-8 lg:px-12 lg:py-12">{children}</main>
      </div>
      <IdeaDialog open={captureOpen} onOpenChange={setCaptureOpen} quick />
    </CaptureCtx.Provider>
  );
}
