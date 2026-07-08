-- Naprawa RLS dla zapisu ankiet — uruchom w Supabase SQL Editor
-- Błąd: "new row violates row-level security policy for table patients"

-- 1. Funkcja pomocnicza (medical_assessments nie może czytać patients jako anon)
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

-- 2. INSERT patients dla zalogowanego admina (ta sama przeglądarka co panel)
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

-- 3. INSERT medical_assessments (anon + authenticated)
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
