import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import type { Brand } from "@/lib/studio";

type Org = { id: string; name: string; role: string };

type WorkspaceValue = {
  org: Org;
  brands: Brand[];
  brandId: string | null;
  setBrandId: (id: string | null) => void;
};

const Ctx = createContext<WorkspaceValue | null>(null);

export function useWorkspace(): WorkspaceValue {
  const v = useContext(Ctx);
  if (!v) throw new Error("useWorkspace must be used inside the studio layout");
  return v;
}

export const orgsQueryKey = ["orgs"] as const;

export function useOrgs(userId: string) {
  return useQuery({
    queryKey: [...orgsQueryKey, userId],
    queryFn: async (): Promise<Org[]> => {
      const { data, error } = await supabase
        .from("organization_members")
        .select("role, organizations(id, name)")
        .eq("user_id", userId);
      if (error) throw error;
      return (data ?? []).flatMap((m) =>
        m.organizations ? [{ id: m.organizations.id, name: m.organizations.name, role: m.role }] : [],
      );
    },
  });
}

export function useBrands(orgId: string) {
  return useQuery({
    queryKey: ["brands", orgId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("brands")
        .select("*")
        .eq("organization_id", orgId)
        .order("created_at");
      if (error) throw error;
      return data;
    },
  });
}

const BRAND_KEY = "tcp-studio:brand";

export function WorkspaceProvider({ org, children }: { org: Org; children: ReactNode }) {
  const brands = useBrands(org.id);
  const [brandId, setBrandIdState] = useState<string | null>(null);
  useEffect(() => {
    const saved = window.localStorage.getItem(`${BRAND_KEY}:${org.id}`);
    if (saved) setBrandIdState(saved);
  }, [org.id]);
  const list = brands.data ?? [];
  const valid = brandId && list.some((b) => b.id === brandId) ? brandId : null;
  const setBrandId = (id: string | null) => {
    setBrandIdState(id);
    if (id) window.localStorage.setItem(`${BRAND_KEY}:${org.id}`, id);
    else window.localStorage.removeItem(`${BRAND_KEY}:${org.id}`);
  };
  return (
    <Ctx.Provider value={{ org, brands: list, brandId: valid, setBrandId }}>{children}</Ctx.Provider>
  );
}
