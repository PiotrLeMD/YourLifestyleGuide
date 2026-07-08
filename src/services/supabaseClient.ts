import { createClient } from "@supabase/supabase-js";
import type {
  BloodMarkersFormValues,
  CbiFormValues,
  DemographicsFormValues,
  FormMetadata,
  IriFormValue,
} from "@/utils/schema";
import type { DataQualityFlagId, QualificationResult } from "@/utils/qualificationEngine";

export type SubmissionMetadata = FormMetadata & {
  data_quality_flags: DataQualityFlagId[];
};

export type PatientSubmissionPayload = {
  organizationId: string;
  demographics: DemographicsFormValues;
  customData?: Record<string, string | number>;
  cbi: CbiFormValues;
  iri: IriFormValue;
  bloodMarkers: BloodMarkersFormValues;
  metadata?: FormMetadata;
  qualification: QualificationResult;
};

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";

/** Klient wyłącznie anon — bez sesji admina z localStorage (ankieta ≠ panel). */
const supabase =
  supabaseUrl && supabaseAnonKey
    ? createClient(supabaseUrl, supabaseAnonKey, {
        auth: {
          persistSession: false,
          autoRefreshToken: false,
          detectSessionInUrl: false,
        },
      })
    : null;

export type PseudonymizedSubmissionResult = {
  patientId: string;
  assessmentId: string;
};

/**
 * Zapis danych pacjenta w architekturze multi-tenant:
 *
 * - `patients` — dane demograficzne + custom_data + organization_id
 * - `medical_assessments` — wyniki CBI, biomarkery, kwalifikacja (bez PII poza wiekiem/płcią w patients)
 */
export async function submitPatientData(
  data: PatientSubmissionPayload,
  metadata?: FormMetadata,
  flags?: DataQualityFlagId[],
): Promise<PseudonymizedSubmissionResult> {
  const dataQualityFlags = flags ?? data.qualification.dataQualityFlags.map((flag) => flag.id);
  const selectedMetadata = metadata ?? data.metadata;

  const submissionMetadata: SubmissionMetadata | null = selectedMetadata
    ? {
        ...selectedMetadata,
        data_quality_flags: dataQualityFlags,
      }
    : dataQualityFlags.length > 0
      ? {
          totalCbiTimeMs: 0,
          rawAnswersArray: [],
          data_quality_flags: dataQualityFlags,
        }
      : null;

  const patientRecord = {
    organization_id: data.organizationId,
    age: data.demographics.age,
    gender: data.demographics.gender,
    custom_data: data.customData ?? {},
    created_at: new Date().toISOString(),
  };

  const assessmentRecord = {
    cbi_total: data.qualification.cbiScores.total,
    cbi_scores: {
      personalBurnout: data.qualification.cbiScores.personalBurnout,
      workBurnout: data.qualification.cbiScores.workBurnout,
      total: data.qualification.cbiScores.total,
    },
    cbi_raw: data.cbi,
    iri_answer: data.iri,
    blood_markers: data.bloodMarkers,
    survey_metadata: submissionMetadata,
    data_quality_flags: dataQualityFlags,
    blood_metrics: data.qualification.bloodMetrics,
    qualification_status: data.qualification.qualified,
    met_criteria: data.qualification.metCriteria,
    created_at: new Date().toISOString(),
  };

  if (supabase) {
    const patientId = crypto.randomUUID();
    const assessmentId = crypto.randomUUID();

    const { error: patientError } = await supabase.from("patients").insert({
      id: patientId,
      ...patientRecord,
    });

    if (patientError) {
      throw new Error(`Błąd zapisu danych pacjenta: ${patientError.message}`);
    }

    const { error: assessmentError } = await supabase
      .from("medical_assessments")
      .insert({ id: assessmentId, ...assessmentRecord, patient_id: patientId });

    if (assessmentError) {
      throw new Error(`Błąd zapisu wyników medycznych: ${assessmentError.message}`);
    }

    return { patientId, assessmentId };
  }

  await new Promise((resolve) => setTimeout(resolve, 600));

  const mockPatientId = crypto.randomUUID();
  console.info("[MOCK] Zapis do patients:", patientRecord);
  console.info("[MOCK] Zapis do medical_assessments:", {
    ...assessmentRecord,
    patient_id: mockPatientId,
  });

  return {
    patientId: mockPatientId,
    assessmentId: crypto.randomUUID(),
  };
}
