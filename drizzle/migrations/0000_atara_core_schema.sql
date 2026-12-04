
CREATE TYPE public.pipeline_status AS ENUM ('captured','research','planning','design','qa','listing_prep','published','archived');
CREATE TYPE public.member_role AS ENUM ('owner','editor');

CREATE TABLE public.organizations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  created_by uuid NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE public.organization_members (
  organization_id uuid NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  user_id uuid NOT NULL,
  role public.member_role NOT NULL DEFAULT 'editor',
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (organization_id, user_id)
);

CREATE OR REPLACE FUNCTION public.is_org_member(_org uuid) RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.organization_members WHERE organization_id = _org AND user_id = auth.uid())
$$;
CREATE OR REPLACE FUNCTION public.is_org_owner(_org uuid) RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.organization_members WHERE organization_id = _org AND user_id = auth.uid() AND role = 'owner')
$$;
REVOKE EXECUTE ON FUNCTION public.is_org_member(uuid) FROM public, anon;
REVOKE EXECUTE ON FUNCTION public.is_org_owner(uuid) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.is_org_member(uuid) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.is_org_owner(uuid) TO authenticated, service_role;

CREATE TABLE public.brands (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  name text NOT NULL,
  tagline text,
  description text,
  brand_voice text,
  target_audience text,
  shop_type text,
  shop_url text,
  palette jsonb NOT NULL DEFAULT '[]'::jsonb,
  fonts text[] NOT NULL DEFAULT '{}',
  is_sample boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.collections (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  brand_id uuid REFERENCES public.brands(id) ON DELETE SET NULL,
  name text NOT NULL,
  summary text,
  status public.pipeline_status NOT NULL DEFAULT 'planning',
  target_launch_date date,
  cover_color text,
  source_idea_id uuid UNIQUE,
  is_sample boolean NOT NULL DEFAULT false,
  created_by uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.ideas (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  brand_id uuid REFERENCES public.brands(id) ON DELETE SET NULL,
  kind text NOT NULL DEFAULT 'idea' CHECK (kind IN ('idea','note','url')),
  title text NOT NULL,
  description text,
  niche text,
  target_audience text,
  product_types text[] NOT NULL DEFAULT '{}',
  tags text[] NOT NULL DEFAULT '{}',
  source_url text,
  research_notes text,
  season text,
  priority text NOT NULL DEFAULT 'medium' CHECK (priority IN ('low','medium','high')),
  status public.pipeline_status NOT NULL DEFAULT 'captured',
  target_launch_date date,
  archived_at timestamptz,
  converted_collection_id uuid REFERENCES public.collections(id) ON DELETE SET NULL,
  is_sample boolean NOT NULL DEFAULT false,
  created_by uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.collections ADD CONSTRAINT collections_source_idea_fk FOREIGN KEY (source_idea_id) REFERENCES public.ideas(id) ON DELETE SET NULL;

CREATE TABLE public.collection_briefs (
  collection_id uuid PRIMARY KEY REFERENCES public.collections(id) ON DELETE CASCADE,
  organization_id uuid NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  concept text,
  audience text,
  style_direction text,
  colors jsonb NOT NULL DEFAULT '[]'::jsonb,
  fonts text[] NOT NULL DEFAULT '{}',
  motifs text[] NOT NULL DEFAULT '{}',
  phrases text[] NOT NULL DEFAULT '{}',
  prompts text[] NOT NULL DEFAULT '{}',
  notes text,
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.deliverables (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  collection_id uuid NOT NULL REFERENCES public.collections(id) ON DELETE CASCADE,
  title text NOT NULL,
  product_type text,
  done boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.tasks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  collection_id uuid NOT NULL REFERENCES public.collections(id) ON DELETE CASCADE,
  title text NOT NULL,
  done boolean NOT NULL DEFAULT false,
  due_date date,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.assets (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  brand_id uuid REFERENCES public.brands(id) ON DELETE SET NULL,
  title text NOT NULL,
  kind text NOT NULL DEFAULT 'file' CHECK (kind IN ('file','link')),
  storage_path text,
  file_name text,
  mime_type text,
  size_bytes bigint,
  external_url text,
  link_source text,
  notes text,
  tags text[] NOT NULL DEFAULT '{}',
  is_reference boolean NOT NULL DEFAULT false,
  is_sample boolean NOT NULL DEFAULT false,
  created_by uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CHECK ((kind = 'file' AND storage_path IS NOT NULL) OR (kind = 'link' AND external_url IS NOT NULL))
);

CREATE TABLE public.asset_collections (
  asset_id uuid NOT NULL REFERENCES public.assets(id) ON DELETE CASCADE,
  collection_id uuid NOT NULL REFERENCES public.collections(id) ON DELETE CASCADE,
  organization_id uuid NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (asset_id, collection_id)
);

CREATE INDEX ON public.ideas (organization_id, status);
CREATE INDEX ON public.collections (organization_id, status);
CREATE INDEX ON public.assets (organization_id);
CREATE INDEX ON public.tasks (collection_id);
CREATE INDEX ON public.deliverables (collection_id);
CREATE INDEX ON public.asset_collections (collection_id);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.organizations, public.organization_members, public.brands, public.collections, public.ideas, public.collection_briefs, public.deliverables, public.tasks, public.assets, public.asset_collections TO authenticated;
GRANT ALL ON public.organizations, public.organization_members, public.brands, public.collections, public.ideas, public.collection_briefs, public.deliverables, public.tasks, public.assets, public.asset_collections TO service_role;

ALTER TABLE public.organizations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.organization_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.brands ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.collections ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ideas ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.collection_briefs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.deliverables ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.assets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.asset_collections ENABLE ROW LEVEL SECURITY;

CREATE POLICY "members read org" ON public.organizations FOR SELECT TO authenticated USING (public.is_org_member(id));
CREATE POLICY "owners update org" ON public.organizations FOR UPDATE TO authenticated USING (public.is_org_owner(id)) WITH CHECK (public.is_org_owner(id));
CREATE POLICY "owners delete org" ON public.organizations FOR DELETE TO authenticated USING (public.is_org_owner(id));

CREATE POLICY "members read memberships" ON public.organization_members FOR SELECT TO authenticated USING (public.is_org_member(organization_id));
CREATE POLICY "owners add members" ON public.organization_members FOR INSERT TO authenticated WITH CHECK (public.is_org_owner(organization_id));
CREATE POLICY "owners update members" ON public.organization_members FOR UPDATE TO authenticated USING (public.is_org_owner(organization_id)) WITH CHECK (public.is_org_owner(organization_id));
CREATE POLICY "owners remove members" ON public.organization_members FOR DELETE TO authenticated USING (public.is_org_owner(organization_id));

DO $$
DECLARE t text;
BEGIN
  FOREACH t IN ARRAY ARRAY['brands','collections','ideas','collection_briefs','deliverables','tasks','assets','asset_collections'] LOOP
    EXECUTE format('CREATE POLICY "members select" ON public.%I FOR SELECT TO authenticated USING (public.is_org_member(organization_id))', t);
    EXECUTE format('CREATE POLICY "members insert" ON public.%I FOR INSERT TO authenticated WITH CHECK (public.is_org_member(organization_id))', t);
    EXECUTE format('CREATE POLICY "members update" ON public.%I FOR UPDATE TO authenticated USING (public.is_org_member(organization_id)) WITH CHECK (public.is_org_member(organization_id))', t);
    EXECUTE format('CREATE POLICY "members delete" ON public.%I FOR DELETE TO authenticated USING (public.is_org_member(organization_id))', t);
  END LOOP;
END $$;

CREATE OR REPLACE FUNCTION public.touch_updated_at() RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN NEW.updated_at = now(); RETURN NEW; END $$;
CREATE TRIGGER t_brands BEFORE UPDATE ON public.brands FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();
CREATE TRIGGER t_collections BEFORE UPDATE ON public.collections FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();
CREATE TRIGGER t_ideas BEFORE UPDATE ON public.ideas FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();
CREATE TRIGGER t_briefs BEFORE UPDATE ON public.collection_briefs FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();
CREATE TRIGGER t_assets BEFORE UPDATE ON public.assets FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

-- Workspace creation: creator becomes owner
CREATE OR REPLACE FUNCTION public.create_workspace(_name text) RETURNS uuid
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE _id uuid; _uid uuid := auth.uid();
BEGIN
  IF _uid IS NULL THEN RAISE EXCEPTION 'not signed in'; END IF;
  IF coalesce(trim(_name),'') = '' THEN RAISE EXCEPTION 'name required'; END IF;
  INSERT INTO public.organizations(name, created_by) VALUES (trim(_name), _uid) RETURNING id INTO _id;
  INSERT INTO public.organization_members(organization_id, user_id, role) VALUES (_id, _uid, 'owner');
  RETURN _id;
END $$;

-- Idea -> collection, idempotent, keeps provenance
CREATE OR REPLACE FUNCTION public.convert_idea_to_collection(_idea uuid) RETURNS uuid
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE i public.ideas%ROWTYPE; _cid uuid;
BEGIN
  SELECT * INTO i FROM public.ideas WHERE id = _idea FOR UPDATE;
  IF NOT FOUND OR NOT public.is_org_member(i.organization_id) THEN RAISE EXCEPTION 'idea not found'; END IF;
  SELECT id INTO _cid FROM public.collections WHERE source_idea_id = _idea;
  IF _cid IS NOT NULL THEN
    UPDATE public.ideas SET converted_collection_id = _cid WHERE id = _idea;
    RETURN _cid;
  END IF;
  INSERT INTO public.collections(organization_id, brand_id, name, summary, status, target_launch_date, source_idea_id, is_sample, created_by)
  VALUES (i.organization_id, i.brand_id, i.title, i.description, 'planning', i.target_launch_date, i.id, i.is_sample, auth.uid())
  RETURNING id INTO _cid;
  INSERT INTO public.collection_briefs(collection_id, organization_id, concept, audience, notes)
  VALUES (_cid, i.organization_id, i.description, i.target_audience, i.research_notes);
  INSERT INTO public.deliverables(organization_id, collection_id, title, product_type)
  SELECT i.organization_id, _cid, pt, pt FROM unnest(i.product_types) pt;
  UPDATE public.ideas SET converted_collection_id = _cid, status = CASE WHEN status = 'captured' OR status = 'research' THEN 'planning' ELSE status END WHERE id = _idea;
  RETURN _cid;
END $$;

REVOKE EXECUTE ON FUNCTION public.create_workspace(text) FROM public, anon;
REVOKE EXECUTE ON FUNCTION public.convert_idea_to_collection(uuid) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.create_workspace(text) TO authenticated;
GRANT EXECUTE ON FUNCTION public.convert_idea_to_collection(uuid) TO authenticated;
