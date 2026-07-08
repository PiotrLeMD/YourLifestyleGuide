export type CustomFieldType = "text" | "number";

export type CustomField = {
  name: string;
  type: CustomFieldType;
};

export type Organization = {
  id: string;
  name: string;
  logo_url: string | null;
  custom_fields: CustomField[];
  is_active: boolean;
  expires_at: string | null;
  created_at: string;
};

export type OrganizationWithStats = Organization & {
  survey_count: number;
};

export type OrganizationInsert = {
  name: string;
  logo_url?: string | null;
  custom_fields?: CustomField[];
  is_active?: boolean;
  expires_at?: string | null;
};

export type OrganizationUpdate = Partial<OrganizationInsert>;

export type AssessmentRecord = {
  id: string;
  patient_id: string;
  cbi_total: number | null;
  cbi_scores: Record<string, number> | null;
  blood_markers: Record<string, number> | null;
  blood_metrics: Record<string, number> | null;
  qualification_status: boolean | null;
  met_criteria: string[] | null;
  data_quality_flags: string[] | null;
  created_at: string;
  patient: {
    id: string;
    age: number | null;
    gender: string | null;
    custom_data: Record<string, string | number> | null;
    organization_id: string;
  };
};
