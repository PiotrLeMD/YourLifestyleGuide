-- =============================================================================
-- Metabolic AI — schemat B2B multi-tenant
-- Uruchom w Supabase Dashboard → SQL Editor → New query → Run
-- =============================================================================

-- Rozszerzenia
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- =============================================================================
-- 1. Tabele
-- =============================================================================

CREATE TABLE IF NOT EXISTS public.organizations (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name          TEXT NOT NULL,
  logo_url      TEXT,
  custom_fields JSONB NOT NULL DEFAULT '[]'::jsonb,
  is_active     BOOLEAN NOT NULL DEFAULT true,
  expires_at    TIMESTAMPTZ,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.patients (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES public.organizations (id) ON DELETE CASCADE,
  age             INTEGER NOT NULL CHECK (age >= 18 AND age <= 120),
  gender          TEXT NOT NULL CHECK (gender IN ('female', 'male')),
  custom_data     JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.medical_assessments (
  id                   UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  patient_id           UUID NOT NULL REFERENCES public.patients (id) ON DELETE CASCADE,
  cbi_total            NUMERIC,
  cbi_scores           JSONB,
  cbi_raw              JSONB,
  iri_answer           NUMERIC,
  blood_markers        JSONB,
  blood_metrics        JSONB,
  survey_metadata      JSONB,
  data_quality_flags   TEXT[],
  qualification_status BOOLEAN,
  met_criteria         TEXT[],
  created_at           TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Migracja: uzupełnij kolumny, jeśli tabela istniała wcześniej bez nich
ALTER TABLE public.medical_assessments
  ADD COLUMN IF NOT EXISTS cbi_total            NUMERIC,
  ADD COLUMN IF NOT EXISTS cbi_scores           JSONB,
  ADD COLUMN IF NOT EXISTS cbi_raw              JSONB,
  ADD COLUMN IF NOT EXISTS iri_answer           NUMERIC,
  ADD COLUMN IF NOT EXISTS blood_markers        JSONB,
  ADD COLUMN IF NOT EXISTS blood_metrics        JSONB,
  ADD COLUMN IF NOT EXISTS survey_metadata      JSONB,
  ADD COLUMN IF NOT EXISTS data_quality_flags   TEXT[],
  ADD COLUMN IF NOT EXISTS qualification_status BOOLEAN,
  ADD COLUMN IF NOT EXISTS met_criteria         TEXT[],
  ADD COLUMN IF NOT EXISTS created_at           TIMESTAMPTZ NOT NULL DEFAULT now();

ALTER TABLE public.patients
  ADD COLUMN IF NOT EXISTS organization_id UUID REFERENCES public.organizations (id) ON DELETE CASCADE,
  ADD COLUMN IF NOT EXISTS custom_data     JSONB NOT NULL DEFAULT '{}'::jsonb,
  ADD COLUMN IF NOT EXISTS created_at      TIMESTAMPTZ NOT NULL DEFAULT now();

ALTER TABLE public.organizations
  ADD COLUMN IF NOT EXISTS logo_url      TEXT,
  ADD COLUMN IF NOT EXISTS custom_fields JSONB NOT NULL DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS is_active     BOOLEAN NOT NULL DEFAULT true,
  ADD COLUMN IF NOT EXISTS expires_at    TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS created_at    TIMESTAMPTZ NOT NULL DEFAULT now();

-- Indeksy pod zapytania panelu admina i raportów
CREATE INDEX IF NOT EXISTS idx_patients_organization_id
  ON public.patients (organization_id);

CREATE INDEX IF NOT EXISTS idx_medical_assessments_patient_id
  ON public.medical_assessments (patient_id);

CREATE INDEX IF NOT EXISTS idx_organizations_is_active_expires
  ON public.organizations (is_active, expires_at);

-- =============================================================================
-- 2. Row Level Security (RLS)
-- =============================================================================

-- Pomocnicza funkcja: subquery w RLS nie widzi patients jako anon (brak SELECT).
CREATE OR REPLACE FUNCTION public.is_patient_in_active_org(p_patient_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
STABLE
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.patients p
    JOIN public.organizations o ON o.id = p.organization_id
    WHERE p.id = p_patient_id
      AND o.is_active = true
      AND (o.expires_at IS NULL OR o.expires_at > now())
  );
$$;

REVOKE ALL ON FUNCTION public.is_patient_in_active_org(UUID) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.is_patient_in_active_org(UUID) TO anon, authenticated;

ALTER TABLE public.organizations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.patients ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.medical_assessments ENABLE ROW LEVEL SECURITY;

-- --- organizations ---

-- Ankieta publiczna: odczyt tylko aktywnych, niewygasłych organizacji
DROP POLICY IF EXISTS "anon_read_active_organizations" ON public.organizations;
CREATE POLICY "anon_read_active_organizations"
  ON public.organizations
  FOR SELECT
  TO anon
  USING (
    is_active = true
    AND (expires_at IS NULL OR expires_at > now())
  );

-- Panel admina: pełny odczyt wszystkich organizacji
DROP POLICY IF EXISTS "authenticated_read_all_organizations" ON public.organizations;
CREATE POLICY "authenticated_read_all_organizations"
  ON public.organizations
  FOR SELECT
  TO authenticated
  USING (true);

DROP POLICY IF EXISTS "authenticated_insert_organizations" ON public.organizations;
CREATE POLICY "authenticated_insert_organizations"
  ON public.organizations
  FOR INSERT
  TO authenticated
  WITH CHECK (true);

DROP POLICY IF EXISTS "authenticated_update_organizations" ON public.organizations;
CREATE POLICY "authenticated_update_organizations"
  ON public.organizations
  FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- --- patients ---

-- Uczestnik ankiety (anon): zapis tylko do aktywnej organizacji
DROP POLICY IF EXISTS "anon_insert_patients" ON public.patients;
CREATE POLICY "anon_insert_patients"
  ON public.patients
  FOR INSERT
  TO anon
  WITH CHECK (
    EXISTS (
      SELECT 1
      FROM public.organizations o
      WHERE o.id = organization_id
        AND o.is_active = true
        AND (o.expires_at IS NULL OR o.expires_at > now())
    )
  );

-- Gdy admin jest zalogowany w tej samej przeglądarce (rola authenticated)
DROP POLICY IF EXISTS "authenticated_insert_patients" ON public.patients;
CREATE POLICY "authenticated_insert_patients"
  ON public.patients
  FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1
      FROM public.organizations o
      WHERE o.id = organization_id
        AND o.is_active = true
        AND (o.expires_at IS NULL OR o.expires_at > now())
    )
  );

DROP POLICY IF EXISTS "authenticated_read_patients" ON public.patients;
CREATE POLICY "authenticated_read_patients"
  ON public.patients
  FOR SELECT
  TO authenticated
  USING (true);

-- --- medical_assessments ---

-- Uczestnik ankiety (anon): zapis wyników powiązany z pacjentem z aktywnej org.
DROP POLICY IF EXISTS "anon_insert_medical_assessments" ON public.medical_assessments;
CREATE POLICY "anon_insert_medical_assessments"
  ON public.medical_assessments
  FOR INSERT
  TO anon
  WITH CHECK (public.is_patient_in_active_org(patient_id));

DROP POLICY IF EXISTS "authenticated_insert_medical_assessments" ON public.medical_assessments;
CREATE POLICY "authenticated_insert_medical_assessments"
  ON public.medical_assessments
  FOR INSERT
  TO authenticated
  WITH CHECK (public.is_patient_in_active_org(patient_id));

-- Panel admina: odczyt wyników (w tym data_quality_flags — niewidoczne dla anon)
DROP POLICY IF EXISTS "authenticated_read_medical_assessments" ON public.medical_assessments;
CREATE POLICY "authenticated_read_medical_assessments"
  ON public.medical_assessments
  FOR SELECT
  TO authenticated
  USING (true);

-- =============================================================================
-- 3. Storage — bucket logotypów organizacji
-- =============================================================================

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'logos',
  'logos',
  true,
  2097152, -- 2 MB
  ARRAY['image/png', 'image/jpeg', 'image/webp', 'image/svg+xml']
)
ON CONFLICT (id) DO UPDATE
SET
  public = EXCLUDED.public,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

DROP POLICY IF EXISTS "public_read_logos" ON storage.objects;
CREATE POLICY "public_read_logos"
  ON storage.objects
  FOR SELECT
  TO public
  USING (bucket_id = 'logos');

DROP POLICY IF EXISTS "authenticated_insert_logos" ON storage.objects;
CREATE POLICY "authenticated_insert_logos"
  ON storage.objects
  FOR INSERT
  TO authenticated
  WITH CHECK (bucket_id = 'logos');

DROP POLICY IF EXISTS "authenticated_select_logos" ON storage.objects;
CREATE POLICY "authenticated_select_logos"
  ON storage.objects
  FOR SELECT
  TO authenticated
  USING (bucket_id = 'logos');

DROP POLICY IF EXISTS "authenticated_update_logos" ON storage.objects;
CREATE POLICY "authenticated_update_logos"
  ON storage.objects
  FOR UPDATE
  TO authenticated
  USING (bucket_id = 'logos')
  WITH CHECK (bucket_id = 'logos');

DROP POLICY IF EXISTS "authenticated_delete_logos" ON storage.objects;
CREATE POLICY "authenticated_delete_logos"
  ON storage.objects
  FOR DELETE
  TO authenticated
  USING (bucket_id = 'logos');

-- =============================================================================
-- 4. (Opcjonalnie) Pierwsze konto administratora
-- =============================================================================
-- ZMIEŃ email i hasło przed uruchomieniem tej sekcji!
-- Hasło musi spełniać wymagania Supabase Auth (min. 6 znaków).
--
-- Po utworzeniu zaloguj się na: /admin/login

DO $$
DECLARE
  admin_email    TEXT := 'admin@metabolic-ai.local';
  admin_password TEXT := 'ChangeMe123!';
  new_user_id    UUID := gen_random_uuid();
BEGIN
  -- Pomiń, jeśli użytkownik już istnieje
  IF EXISTS (SELECT 1 FROM auth.users WHERE email = admin_email) THEN
    RAISE NOTICE 'Użytkownik % już istnieje — pomijam tworzenie.', admin_email;
    RETURN;
  END IF;

  INSERT INTO auth.users (
    instance_id,
    id,
    aud,
    role,
    email,
    encrypted_password,
    email_confirmed_at,
    raw_app_meta_data,
    raw_user_meta_data,
    created_at,
    updated_at,
    confirmation_token,
    email_change,
    email_change_token_new,
    recovery_token
  ) VALUES (
    '00000000-0000-0000-0000-000000000000',
    new_user_id,
    'authenticated',
    'authenticated',
    admin_email,
    crypt(admin_password, gen_salt('bf')),
    now(),
    '{"provider":"email","providers":["email"],"role":"admin"}',
    '{"full_name":"Administrator Metabolic AI"}',
    now(),
    now(),
    '',
    '',
    '',
    ''
  );

  INSERT INTO auth.identities (
    id,
    user_id,
    identity_data,
    provider,
    provider_id,
    last_sign_in_at,
    created_at,
    updated_at
  ) VALUES (
    gen_random_uuid(),
    new_user_id,
    jsonb_build_object('sub', new_user_id::text, 'email', admin_email),
    'email',
    new_user_id::text,
    now(),
    now(),
    now()
  );

  RAISE NOTICE 'Utworzono administratora: % / hasło: %', admin_email, admin_password;
  RAISE NOTICE 'ZMIEŃ HASŁO po pierwszym logowaniu (Authentication → Users w Supabase).';
END $$;
