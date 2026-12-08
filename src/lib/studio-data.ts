import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { errorMessage } from "@/lib/studio";

export const BUCKET = "studio-assets";

export function useIdeas(orgId: string) {
  return useQuery({
    queryKey: ["ideas", orgId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("ideas")
        .select("*")
        .eq("organization_id", orgId)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });
}

export function useCollections(orgId: string) {
  return useQuery({
    queryKey: ["collections", orgId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("collections")
        .select("*, collection_briefs(colors)")
        .eq("organization_id", orgId)
        .order("updated_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });
}
export type CollectionRow = NonNullable<ReturnType<typeof useCollections>["data"]>[number];

export function useCollection(id: string) {
  return useQuery({
    queryKey: ["collection", id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("collections")
        .select("*, collection_briefs(*)")
        .eq("id", id)
        .maybeSingle();
      if (error) throw error;
      return data;
    },
  });
}

export function useDeliverables(collectionId: string) {
  return useQuery({
    queryKey: ["deliverables", collectionId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("deliverables")
        .select("*")
        .eq("collection_id", collectionId)
        .order("created_at");
      if (error) throw error;
      return data;
    },
  });
}

export function useTasks(orgId: string) {
  return useQuery({
    queryKey: ["tasks", orgId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("tasks")
        .select("*, collections(name)")
        .eq("organization_id", orgId)
        .order("created_at");
      if (error) throw error;
      return data;
    },
  });
}

export function useAssets(orgId: string) {
  return useQuery({
    queryKey: ["assets", orgId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("assets")
        .select("*, asset_collections(collection_id)")
        .eq("organization_id", orgId)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });
}
export type AssetRow = NonNullable<ReturnType<typeof useAssets>["data"]>[number];

/** Private files are only reachable through short-lived signed links. */
export function useSignedUrls(paths: (string | null | undefined)[]) {
  const sorted = [...new Set(paths.filter((p): p is string => !!p))].sort();
  return useQuery({
    queryKey: ["signed", sorted],
    enabled: sorted.length > 0,
    staleTime: 30 * 60_000,
    queryFn: async () => {
      const { data, error } = await supabase.storage.from(BUCKET).createSignedUrls(sorted, 3600);
      if (error) throw error;
      const map: Record<string, string> = {};
      for (const d of data) if (d.path && d.signedUrl) map[d.path] = d.signedUrl;
      return map;
    },
  });
}

type Result = { data?: unknown; error: { message: string } | null };

/** Runs a write, shows the outcome, and refreshes every list that could show the record. */
export function useWrite() {
  const qc = useQueryClient();
  const [pending, setPending] = useState(false);
  async function write(fn: () => PromiseLike<Result>, success?: string): Promise<{ ok: boolean; data: unknown }> {
    setPending(true);
    try {
      const { data, error } = await fn();
      if (error) {
        toast.error(error.message);
        return { ok: false, data: null };
      }
      if (success) toast.success(success);
      await qc.invalidateQueries({ predicate: (q) => q.queryKey[0] !== "signed" });
      return { ok: true, data: data ?? null };
    } catch (e) {
      toast.error(errorMessage(e));
      return { ok: false, data: null };
    } finally {
      setPending(false);
    }
  }
  return { write, pending };
}
