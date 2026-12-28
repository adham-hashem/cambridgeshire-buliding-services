/*
  # Limit dashboard data to the admin account

  Before this update, several rules allowed ANY signed-in account to read, change or delete dashboard
  data, including customers' quote requests. This replaces them with a check against a list of admins.

  - admin_users   the accounts allowed to use the dashboard (starts with the account that owns the projects)
  - is_admin()    true when the signed-in account is on that list

  What visitors can do on the website stays the same. No customer or project data is changed or deleted.
  Safe to run more than once.

  To add another admin later:
    INSERT INTO admin_users (user_id) SELECT id FROM auth.users WHERE email = 'name@example.com';
*/

BEGIN;

CREATE TABLE IF NOT EXISTS public.admin_users (
  user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now()
);
-- No policies on purpose: the list can only be changed from the Supabase dashboard.
ALTER TABLE public.admin_users ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.admin_users FROM anon, authenticated;

-- Stop here, changing nothing, if the owner account does not exist. Otherwise nobody could use the dashboard.
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM auth.users WHERE id = 'a2b2efad-6a0e-40fb-9871-4f6c60da56df') THEN
    RAISE EXCEPTION 'The account that owns the projects was not found. Nothing was changed.';
  END IF;
END $$;
INSERT INTO public.admin_users (user_id) VALUES ('a2b2efad-6a0e-40fb-9871-4f6c60da56df') ON CONFLICT DO NOTHING;

CREATE OR REPLACE FUNCTION public.is_admin() RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = ''
AS $$ SELECT EXISTS (SELECT 1 FROM public.admin_users WHERE user_id = auth.uid()) $$;
REVOKE ALL ON FUNCTION public.is_admin() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.is_admin() TO authenticated;

-- Remove every existing rule on the dashboard's tables, then give the admin full access to each one.
DO $$
DECLARE
  t text;
  p record;
BEGIN
  FOREACH t IN ARRAY ARRAY[
    'projects', 'services', 'testimonials', 'garden_journal', 'transformations', 'homepage_content',
    'media_library', 'analytics', 'admin_profiles', 'budget_options', 'quote_form_settings',
    'quote_requests', 'consultation_requests', 'newsletter_subscribers', 'visualizer_submissions'
  ] LOOP
    FOR p IN SELECT policyname FROM pg_policies WHERE schemaname = 'public' AND tablename = t LOOP
      EXECUTE format('DROP POLICY %I ON public.%I', p.policyname, t);
    END LOOP;
    EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY', t);
    EXECUTE format('CREATE POLICY "Admins have full access" ON public.%I FOR ALL TO authenticated USING ((SELECT public.is_admin())) WITH CHECK ((SELECT public.is_admin()))', t);
  END LOOP;
END $$;

-- What visitors to the website may do, exactly as before.
CREATE POLICY "Public can view published projects" ON public.projects FOR SELECT TO anon, authenticated USING (status = 'published');
CREATE POLICY "Public can view services" ON public.services FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Public can view featured testimonials" ON public.testimonials FOR SELECT TO anon, authenticated USING (featured = true);
CREATE POLICY "Public can view published journal" ON public.garden_journal FOR SELECT TO anon, authenticated USING (published = true);
CREATE POLICY "Public can view published transformations" ON public.transformations FOR SELECT TO anon, authenticated USING (published = true);
CREATE POLICY "Public can view budget_options" ON public.budget_options FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Public can view quote_form_settings" ON public.quote_form_settings FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Public can submit quote requests" ON public.quote_requests FOR INSERT TO anon, authenticated WITH CHECK (true);
CREATE POLICY "Public can submit consultation requests" ON public.consultation_requests FOR INSERT TO anon, authenticated WITH CHECK (true);
CREATE POLICY "Public can subscribe to newsletter" ON public.newsletter_subscribers FOR INSERT TO anon, authenticated WITH CHECK (true);
CREATE POLICY "Public can submit visualizer requests" ON public.visualizer_submissions FOR INSERT TO anon, authenticated WITH CHECK (true);

-- Uploaded files: same approach, for the website's four storage folders.
DO $$
DECLARE p record;
BEGIN
  FOR p IN
    SELECT policyname FROM pg_policies
    WHERE schemaname = 'storage' AND tablename = 'objects'
      AND concat(qual, ' ', with_check) ~ '(media|transformations|visualizer|consultations)'
  LOOP
    EXECUTE format('DROP POLICY %I ON storage.objects', p.policyname);
  END LOOP;
END $$;
CREATE POLICY "Admins can manage website files" ON storage.objects FOR ALL TO authenticated
  USING (bucket_id IN ('media', 'transformations', 'visualizer', 'consultations') AND (SELECT public.is_admin()))
  WITH CHECK (bucket_id IN ('media', 'transformations', 'visualizer', 'consultations') AND (SELECT public.is_admin()));
CREATE POLICY "Public can view website photos" ON storage.objects FOR SELECT TO anon, authenticated USING (bucket_id IN ('media', 'transformations'));
CREATE POLICY "Public can upload visualizer files" ON storage.objects FOR INSERT TO anon, authenticated WITH CHECK (bucket_id = 'visualizer');
CREATE POLICY "Anyone can upload consultation images" ON storage.objects FOR INSERT TO anon, authenticated WITH CHECK (bucket_id = 'consultations');
-- Kept only until the quote form no longer needs it. The next migration removes it.
CREATE POLICY "Anyone can read consultation images" ON storage.objects FOR SELECT TO anon, authenticated USING (bucket_id = 'consultations');

COMMIT;

-- Shows who can use the dashboard. This should be the email address you sign in with.
SELECT u.email AS dashboard_admin FROM public.admin_users a JOIN auth.users u ON u.id = a.user_id;
