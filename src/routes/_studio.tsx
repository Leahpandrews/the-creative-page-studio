import { Outlet, createFileRoute, redirect } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { lovable } from "@/integrations/lovable-client";
import { supabase } from "@/integrations/supabase/client";
import { ErrorState, Field } from "@/components/studio/ui";
import { StudioShell, type ShellUser } from "@/components/studio/shell";
import { useWrite } from "@/lib/studio-data";
import { errorMessage } from "@/lib/studio";
import { WorkspaceProvider, useOrgs } from "@/lib/workspace";

export const Route = createFileRoute("/_studio")({
  beforeLoad: ({ context }) => {
    if (!context.session) throw redirect({ to: "/" });
  },
  component: StudioLayout,
});

function Centered({ children }: { children: React.ReactNode }) {
  return <div className="flex min-h-screen items-center justify-center bg-background px-6">{children}</div>;
}

function Onboarding() {
  const [name, setName] = useState("My studio");
  const { write, pending } = useWrite();
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    await write(() => supabase.rpc("create_workspace", { _name: name.trim() }), "Workspace created");
  };
  return (
    <Centered>
      <form onSubmit={submit} className="w-full max-w-md rounded-lg border bg-card p-8">
        <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">Welcome to The Creative Page Studio</p>
        <h1 className="mt-2 text-4xl">Name your workspace</h1>
        <p className="mt-2 text-sm text-muted-foreground">A workspace holds your brands, ideas, collections and files. Only its members can see them. You can add optional sample data afterwards.</p>
        <Field label="Workspace name" className="mt-6">
          {(id) => <Input id={id} value={name} onChange={(e) => setName(e.target.value)} required maxLength={80} />}
        </Field>
        <Button type="submit" className="mt-6 w-full" disabled={pending || !name.trim()}>
          {pending ? "Creating…" : "Create workspace"}
        </Button>
      </form>
    </Centered>
  );
}

function Workspace({ user }: { user: ShellUser }) {
  const orgs = useOrgs(user.id);
  if (orgs.isPending) {
    return (
      <Centered>
        <p role="status" className="text-sm text-muted-foreground">
          Opening your studio…
        </p>
      </Centered>
    );
  }
  if (orgs.isError) {
    return (
      <Centered>
        <div className="w-full max-w-lg">
          <ErrorState message={errorMessage(orgs.error)} onRetry={() => void orgs.refetch()} />
        </div>
      </Centered>
    );
  }
  const org = orgs.data[0];
  if (!org) return <Onboarding />;
  return (
    <WorkspaceProvider org={org}>
      <StudioShell user={user}>
        <Outlet />
      </StudioShell>
    </WorkspaceProvider>
  );
}

function StudioLayout() {
  const { data: session } = lovable.auth.useSession();
  const fromRoute = Route.useRouteContext().session;
  const user = session?.user ?? fromRoute?.user;
  if (!user) {
    return (
      <Centered>
        <p className="text-sm text-muted-foreground">You're signed out.</p>
      </Centered>
    );
  }
  return <Workspace user={{ id: user.id, email: user.email, name: user.name, image: user.image }} />;
}
