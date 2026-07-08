-- Uzupełnienie kolumn medical_assessments (gdy tabela powstała ze starszego schematu)
-- Uruchom w Supabase → SQL Editor → Run
-- Po uruchomieniu: Settings → API → "Reload schema cache" (lub odczekaj ~1 min)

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

-- patients — kolumny B2B (jeśli brakuje)
ALTER TABLE public.patients
  ADD COLUMN IF NOT EXISTS organization_id UUID REFERENCES public.organizations (id) ON DELETE CASCADE,
  ADD COLUMN IF NOT EXISTS custom_data     JSONB NOT NULL DEFAULT '{}'::jsonb,
  ADD COLUMN IF NOT EXISTS created_at      TIMESTAMPTZ NOT NULL DEFAULT now();

-- organizations — kolumny B2B (jeśli brakuje)
ALTER TABLE public.organizations
  ADD COLUMN IF NOT EXISTS logo_url      TEXT,
  ADD COLUMN IF NOT EXISTS custom_fields JSONB NOT NULL DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS is_active     BOOLEAN NOT NULL DEFAULT true,
  ADD COLUMN IF NOT EXISTS expires_at    TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS created_at    TIMESTAMPTZ NOT NULL DEFAULT now();

-- Odśwież cache PostgREST (Supabase API)
NOTIFY pgrst, 'reload schema';
