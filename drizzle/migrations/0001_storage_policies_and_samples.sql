
CREATE POLICY "studio assets member read" ON storage.objects FOR SELECT TO authenticated
  USING (bucket_id = 'studio-assets' AND public.is_org_member(((storage.foldername(name))[1])::uuid));
CREATE POLICY "studio assets member insert" ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'studio-assets' AND public.is_org_member(((storage.foldername(name))[1])::uuid));
CREATE POLICY "studio assets member update" ON storage.objects FOR UPDATE TO authenticated
  USING (bucket_id = 'studio-assets' AND public.is_org_member(((storage.foldername(name))[1])::uuid));
CREATE POLICY "studio assets member delete" ON storage.objects FOR DELETE TO authenticated
  USING (bucket_id = 'studio-assets' AND public.is_org_member(((storage.foldername(name))[1])::uuid));

CREATE OR REPLACE FUNCTION public.seed_sample_data(_org uuid) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE b1 uuid; b2 uuid; c uuid; i uuid;
BEGIN
  IF NOT public.is_org_member(_org) THEN RAISE EXCEPTION 'not a member'; END IF;
  IF EXISTS (SELECT 1 FROM public.brands WHERE organization_id = _org AND is_sample) THEN RETURN; END IF;

  INSERT INTO public.brands(organization_id,name,tagline,description,brand_voice,target_audience,shop_type,palette,fonts,is_sample)
  VALUES (_org,'The Creative Page by LA','Printable party kits and digital keepsakes','Sample brand profile for digital downloads.','Warm, witty, editorial','Hosts and gift-givers planning themed gatherings','Etsy digital products',
   '[{"name":"Forest","hex":"#263D38"},{"name":"Ivory","hex":"#F8F6F1"},{"name":"Sage","hex":"#A7B5A0"},{"name":"Terracotta","hex":"#C69B88"}]','{"Cormorant Garamond","DM Sans"}',true)
  RETURNING id INTO b1;
  INSERT INTO public.brands(organization_id,name,tagline,description,brand_voice,target_audience,shop_type,palette,fonts,is_sample)
  VALUES (_org,'TCP Off the Page','Print-on-demand goods from our designs','Sample POD sister brand.','Playful, giftable','Gift shoppers and hobby communities','Print on demand',
   '[{"name":"Dusty blue","hex":"#A8BAC7"},{"name":"Charcoal","hex":"#303632"},{"name":"Terracotta","hex":"#C69B88"}]','{"Cormorant Garamond","DM Sans"}',true)
  RETURNING id INTO b2;

  -- Pet Portrait Social
  INSERT INTO public.ideas(organization_id,brand_id,title,description,niche,target_audience,product_types,tags,season,priority,status,research_notes,is_sample)
  VALUES (_org,b1,'Pet Portrait Social','A vintage European art studio party where guests paint their pets.','Pet parties','Pet owners hosting birthdays and gatherings','{"Printable party kit","Invitation","Signage"}','{"pets","watercolor","party"}','Spring','high','planning','Sample research note: validate demand before designing.',true)
  RETURNING id INTO i;
  INSERT INTO public.collections(organization_id,brand_id,name,summary,status,cover_color,source_idea_id,is_sample)
  VALUES (_org,b1,'Pet Portrait Social','Vintage European art studio watercolor pet portrait party kit.','design','#718DA5',i,true) RETURNING id INTO c;
  UPDATE public.ideas SET converted_collection_id = c WHERE id = i;
  INSERT INTO public.collection_briefs(collection_id,organization_id,concept,audience,style_direction,colors,fonts,motifs,phrases,prompts)
  VALUES (c,_org,'A painterly pet portrait party in a vintage European art studio.','Pet owners hosting creative gatherings','Loose watercolor, aged paper, gallery labels',
   '[{"name":"French blue","hex":"#718DA5"},{"name":"Coral","hex":"#C77968"},{"name":"Moss","hex":"#69775F"},{"name":"Buttercream","hex":"#F2D690"},{"name":"Ivory","hex":"#F8F3E9"},{"name":"Charcoal","hex":"#34373A"}]',
   '{"Cormorant Garamond","DM Sans"}','{"Easels","Paint palettes","Berets","Paw prints","Gilded frames"}','{"Pawtraits & Prosecco","Every pet is a masterpiece"}','{"Watercolor illustration of a dog on an easel in a sunlit Parisian studio, ivory paper texture"}');
  INSERT INTO public.deliverables(organization_id,collection_id,title,product_type) VALUES
   (_org,c,'Editable invitation','Invitation'),(_org,c,'Welcome sign','Signage'),(_org,c,'Gallery name cards','Printable party kit');
  INSERT INTO public.tasks(organization_id,collection_id,title) VALUES (_org,c,'Finalize palette'),(_org,c,'Sketch motif set');

  -- Home Barista Lab
  INSERT INTO public.ideas(organization_id,brand_id,title,description,niche,target_audience,product_types,tags,season,priority,status,is_sample)
  VALUES (_org,b1,'Home Barista Lab','Coffee journal and tasting party kit for home brewers.','Coffee hobbyists','Home baristas and coffee gift buyers','{"Journal","Printable party kit"}','{"coffee","journal","tasting"}','Fall','medium','planning',true)
  RETURNING id INTO i;
  INSERT INTO public.collections(organization_id,brand_id,name,summary,status,cover_color,source_idea_id,is_sample)
  VALUES (_org,b1,'Home Barista Lab','Coffee journal and tasting party kit.','planning','#49362E',i,true) RETURNING id INTO c;
  UPDATE public.ideas SET converted_collection_id = c WHERE id = i;
  INSERT INTO public.collection_briefs(collection_id,organization_id,concept,audience,style_direction,colors,fonts,motifs,phrases)
  VALUES (c,_org,'A lab-notebook take on home coffee tasting.','Home baristas','Clean lab notebook, stamped labels',
   '[{"name":"Espresso","hex":"#49362E"},{"name":"Cream","hex":"#F3E8D7"},{"name":"Dusty blue","hex":"#7692A5"},{"name":"Terracotta","hex":"#B86F59"},{"name":"Olive","hex":"#73745B"},{"name":"Brass","hex":"#B18A51"}]',
   '{"Cormorant Garamond","DM Sans"}','{"Beakers","Coffee beans","Pour-over kettles"}','{"Brewed with science","Tasting notes"}');
  INSERT INTO public.deliverables(organization_id,collection_id,title,product_type) VALUES
   (_org,c,'Coffee tasting journal','Journal'),(_org,c,'Tasting party score cards','Printable party kit');

  -- Mahjong Social Club
  INSERT INTO public.ideas(organization_id,brand_id,title,description,niche,target_audience,product_types,tags,priority,status,is_sample)
  VALUES (_org,b2,'Mahjong Social Club','Game-night goods for mahjong groups.','Mahjong','Mahjong clubs and game-night hosts','{"Tote","Score sheets"}','{"mahjong","game night"}','medium','research',true)
  RETURNING id INTO i;
  INSERT INTO public.collections(organization_id,brand_id,name,summary,status,cover_color,source_idea_id,is_sample)
  VALUES (_org,b2,'Mahjong Social Club','Game-night POD goods and printables.','research','#A8BAC7',i,true) RETURNING id INTO c;
  UPDATE public.ideas SET converted_collection_id = c WHERE id = i;
  INSERT INTO public.collection_briefs(collection_id,organization_id,concept,motifs)
  VALUES (c,_org,'A chic social club for mahjong nights.','{"Tiles","Bamboo","Dragons"}');

  INSERT INTO public.ideas(organization_id,brand_id,title,kind,niche,tags,priority,status,is_sample)
  VALUES (_org,b1,'Garden tea party planner','idea','Garden parties','{"tea","spring"}','low','captured',true);
END $$;
REVOKE EXECUTE ON FUNCTION public.seed_sample_data(uuid) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.seed_sample_data(uuid) TO authenticated;

CREATE OR REPLACE FUNCTION public.remove_sample_data(_org uuid) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NOT public.is_org_member(_org) THEN RAISE EXCEPTION 'not a member'; END IF;
  DELETE FROM public.collections WHERE organization_id = _org AND is_sample;
  DELETE FROM public.ideas WHERE organization_id = _org AND is_sample;
  DELETE FROM public.brands WHERE organization_id = _org AND is_sample;
END $$;
REVOKE EXECUTE ON FUNCTION public.remove_sample_data(uuid) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.remove_sample_data(uuid) TO authenticated;
