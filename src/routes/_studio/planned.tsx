import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "@/components/studio/ui";
import { pageHead } from "@/lib/head";

export const Route = createFileRoute("/_studio/planned")({
  head: () => pageHead("Planned modules", "Modules planned for later phases of The Creative Page Studio. None of them are available yet."),
  component: Planned,
});

const MODULES = [
  { name: "Discover", text: "Niche and trend research, with every finding linked to a dated source." },
  { name: "Trend Scout", text: "An assistant that watches for seasonal and niche opportunities and suggests ideas for your Idea Bank." },
  { name: "Creative Director", text: "An assistant that turns an idea into a draft creative brief for you to edit." },
  { name: "Design Studio", text: "Image generation through connected providers, with production quality checks before anything is marked ready." },
  { name: "Products & Listing Studio", text: "Product records, titles, tags and descriptions prepared from your collections." },
  { name: "Etsy drafts", text: "Sending prepared listings to Etsy as drafts for your review. Nothing is published automatically." },
  { name: "Calendar", text: "Launch dates and tasks on a seasonal calendar." },
  { name: "Analytics", text: "Performance from your real shop data once a shop is connected." },
];

function Planned() {
  return (
    <>
      <PageHeader eyebrow="Roadmap" title="Planned modules" description="These are not built yet and nothing here is active. This page only shows what later phases are meant to add." />
      <ul className="grid gap-4 sm:grid-cols-2">
        {MODULES.map((m) => (
          <li key={m.name} className="rounded-lg border border-dashed bg-card p-5">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-2xl">{m.name}</h2>
              <span className="shrink-0 rounded-full border px-2.5 py-0.5 text-xs font-medium uppercase tracking-wide text-muted-foreground">Planned</span>
            </div>
            <p className="mt-2 text-sm text-muted-foreground">{m.text}</p>
          </li>
        ))}
      </ul>
    </>
  );
}
