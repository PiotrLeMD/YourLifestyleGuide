import { createClient } from "@/lib/supabase/client";
import type {
  AssessmentRecord,
  CustomField,
  Organization,
  OrganizationInsert,
  OrganizationUpdate,
  OrganizationWithStats,
} from "@/types/organization";
import { isAfter, parseISO } from "date-fns";

export type OrganizationAccessStatus =
  | { allowed: true; organization: Organization }
  | { allowed: false; reason: "not_found" | "inactive" | "expired" };

function parseOrganization(row: Record<string, unknown>): Organization {
  return {
    id: row.id as string,
    name: row.name as string,
    logo_url: (row.logo_url as string | null) ?? null,
    custom_fields: Array.isArray(row.custom_fields)
      ? (row.custom_fields as CustomField[])
      : [],
    is_active: Boolean(row.is_active),
    expires_at: (row.expires_at as string | null) ?? null,
    created_at: row.created_at as string,
  };
}

export function checkOrganizationAccess(org: Organization | null): OrganizationAccessStatus {
  if (!org) {
    return { allowed: false, reason: "not_found" };
  }

  if (!org.is_active) {
    return { allowed: false, reason: "inactive" };
  }

  if (org.expires_at) {
    const expiresAt = parseISO(org.expires_at);
    if (!isAfter(expiresAt, new Date())) {
      return { allowed: false, reason: "expired" };
    }
  }

  return { allowed: true, organization: org };
}

export async function fetchOrganizationById(orgId: string): Promise<Organization | null> {
  const supabase = createClient();

  const { data, error } = await supabase
    .from("organizations")
    .select("*")
    .eq("id", orgId)
    .maybeSingle();

  if (error || !data) {
    if (!supabase) return null;
    console.error("[organizations] fetch error:", error?.message);
    return null;
  }

  return parseOrganization(data);
}

export async function fetchOrganizationsWithStats(): Promise<OrganizationWithStats[]> {
  const supabase = createClient();

  const { data: orgs, error } = await supabase
    .from("organizations")
    .select("*")
    .order("created_at", { ascending: false });

  if (error || !orgs) {
    console.error("[organizations] list error:", error?.message);
    return [];
  }

  const results: OrganizationWithStats[] = [];

  for (const row of orgs) {
    const org = parseOrganization(row);
    const { count } = await supabase
      .from("patients")
      .select("*", { count: "exact", head: true })
      .eq("organization_id", org.id);

    results.push({ ...org, survey_count: count ?? 0 });
  }

  return results;
}

export async function createOrganization(
  payload: OrganizationInsert,
): Promise<{ organization: Organization | null; error: string | null }> {
  const supabase = createClient();

  const { data, error } = await supabase
    .from("organizations")
    .insert({
      name: payload.name,
      logo_url: payload.logo_url ?? null,
      custom_fields: payload.custom_fields ?? [],
      is_active: payload.is_active ?? true,
      expires_at: payload.expires_at ?? null,
    })
    .select()
    .single();

  if (error) {
    return { organization: null, error: error.message };
  }

  return { organization: parseOrganization(data), error: null };
}

export async function updateOrganization(
  id: string,
  payload: OrganizationUpdate,
): Promise<{ error: string | null }> {
  const supabase = createClient();

  const { error } = await supabase.from("organizations").update(payload).eq("id", id);

  if (error) {
    return { error: error.message };
  }

  return { error: null };
}

export async function uploadOrganizationLogo(
  file: File,
  orgId: string,
): Promise<{ url: string | null; error: string | null }> {
  const supabase = createClient();
  const extension = file.name.split(".").pop() ?? "png";
  const path = `${orgId}/${Date.now()}.${extension}`;

  const { error: uploadError } = await supabase.storage
    .from("logos")
    .upload(path, file, { upsert: true, contentType: file.type });

  if (uploadError) {
    return { url: null, error: uploadError.message };
  }

  const {
    data: { publicUrl },
  } = supabase.storage.from("logos").getPublicUrl(path);

  return { url: publicUrl, error: null };
}

export async function fetchOrganizationAssessments(
  organizationId: string,
): Promise<AssessmentRecord[]> {
  const supabase = createClient();

  const { data, error } = await supabase
    .from("medical_assessments")
    .select(
      `
      id,
      patient_id,
      cbi_total,
      cbi_scores,
      blood_markers,
      blood_metrics,
      qualification_status,
      met_criteria,
      data_quality_flags,
      created_at,
      patient:patients!inner (
        id,
        age,
        gender,
        custom_data,
        organization_id
      )
    `,
    )
    .eq("patient.organization_id", organizationId);

  if (error || !data) {
    console.error("[assessments] fetch error:", error?.message);
    return [];
  }

  return data as unknown as AssessmentRecord[];
}

export function getSurveyUrl(orgId: string): string {
  if (typeof window !== "undefined") {
    return `${window.location.origin}/survey/${orgId}`;
  }
  return `/survey/${orgId}`;
}

export function getLinkStatus(org: Organization): "active" | "inactive" | "expired" {
  if (!org.is_active) return "inactive";
  if (org.expires_at && !isAfter(parseISO(org.expires_at), new Date())) {
    return "expired";
  }
  return "active";
}
