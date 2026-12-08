import { createFileRoute, redirect, useRouter } from "@tanstack/react-router";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { lovable } from "@/integrations/lovable-client";

type HomeSearch = { error?: string | undefined; error_description?: string | undefined };
const str = (v: unknown) => (typeof v === "string" && v ? v : undefined);

export const Route = createFileRoute("/")({
  validateSearch: (s: Record<string, unknown>): HomeSearch => ({ error: str(s["error"]), error_description: str(s["error_description"]) }),
  beforeLoad: ({ context }) => {
    if (context.session) throw redirect({ to: "/dashboard" });
  },
  head: () => ({
    meta: [
      { title: "The Creative Page Studio — from inspiration to launch" },
      { name: "description", content: "A creative planning workspace for Etsy digital product and print-on-demand makers: ideas, collections, briefs, assets and pipeline." },
      { property: "og:title", content: "The Creative Page Studio — from inspiration to launch" },
      { property: "og:description", content: "Plan ideas, collections, briefs and assets for your creative brands in one place." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Home,
});

const PALETTE = ["#CA9698", "#D8B46A", "#EAD6D6", "#7D989C", "#BA928B", "#303030"];

function Home() {
  const router = useRouter();
  const { error, error_description } = Route.useSearch();
  const [message, setMessage] = useState<string | null>(null);
  const done = ({ error: e }: { error: unknown }) => {
    if (e) setMessage("Sign-in didn't complete. Please try again.");
    else void router.invalidate();
  };
  const options = { callbackURL: "/dashboard", errorCallbackURL: "/", locale: "en" };
  return (
    <div className="grid min-h-screen lg:grid-cols-[1.1fr_1fr]">
      <section className="flex flex-col justify-between bg-primary px-8 py-10 text-primary-foreground sm:px-14 lg:py-16">
        <div>
          <p className="font-display text-4xl font-semibold tracking-wide">The Creative Page</p>
          <p className="mt-1 text-xs uppercase tracking-[0.32em] text-primary-foreground/90">Studio</p>
        </div>
        <div className="my-12">
          <h1 className="max-w-xl text-5xl leading-[1.05] sm:text-6xl">From inspiration to launch.</h1>
          <p className="mt-5 max-w-md text-base text-primary-foreground/95">
            A planning workspace for digital product and print-on-demand makers. Capture ideas, shape them into collections, write the brief, gather your assets and move each one through your pipeline.
          </p>
        </div>
        <div className="flex h-3 max-w-xs overflow-hidden rounded-full border border-primary-foreground/20" aria-hidden>
          {PALETTE.map((c) => (
            <div key={c} className="flex-1" style={{ backgroundColor: c }} />
          ))}
        </div>
      </section>
      <section className="flex items-center justify-center px-8 py-14 sm:px-14">
        <div className="w-full max-w-sm">
          <h2 className="text-4xl">Open your studio</h2>
          <p className="mt-2 text-sm text-muted-foreground">Sign in to your workspace, or create an account to start one. Your records stay private to your workspace.</p>
          {error || message ? (
            <div role="alert" className="mt-5 rounded-md border border-destructive/40 bg-card p-3 text-sm">
              <p className="font-medium">{message ?? "Sign-in didn't complete."}</p>
              {error_description ? <p className="mt-1 text-muted-foreground">{error_description}</p> : null}
            </div>
          ) : null}
          <div className="mt-7 space-y-3">
            <Button className="h-11 w-full" onClick={() => void lovable.auth.signIn(options).then(done)}>
              {error ? "Try signing in again" : "Sign in"}
            </Button>
            <Button variant="outline" className="h-11 w-full" onClick={() => void lovable.auth.signUp(options).then(done)}>
              Create account
            </Button>
          </div>
          <p className="mt-6 text-xs text-muted-foreground">You can sign in with a code sent to your email, or with Google or Lovable. This is a private preview and isn't published.</p>
        </div>
      </section>
    </div>
  );
}
