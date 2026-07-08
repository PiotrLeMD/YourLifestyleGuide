import { Header } from "@/components/layout/Header";
import { QualificationForm } from "@/components/QualificationForm";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/Card";
import { createClient } from "@/lib/supabase/server";
import { checkOrganizationAccess } from "@/services/organizationService";
import type { CustomField, Organization } from "@/types/organization";
import { AlertCircle } from "lucide-react";
import { notFound } from "next/navigation";

type SurveyPageProps = {
  params: Promise<{ orgId: string }>;
};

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

export default async function SurveyPage({ params }: SurveyPageProps) {
  const { orgId } = await params;
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("organizations")
    .select("*")
    .eq("id", orgId)
    .maybeSingle();

  if (error || !data) {
    notFound();
  }

  const organization = parseOrganization(data);
  const access = checkOrganizationAccess(organization);

  return (
    <div className="min-h-screen bg-ll-gray">
      <Header logoUrl={organization.logo_url} organizationName={organization.name} />
      <main className="mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-12">
        {!access.allowed ? (
          <Card>
            <CardHeader>
              <div className="flex items-start gap-3">
                <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-ll-red" />
                <div>
                  <CardTitle>Badanie zakończone</CardTitle>
                  <CardDescription className="mt-2 text-base text-ll-navy">
                    Badanie dla Twojej organizacji zostało zakończone.
                    {access.reason === "expired" &&
                      " Link do ankiety wygasł — skontaktuj się z administratorem firmy."}
                    {access.reason === "inactive" &&
                      " Organizacja została dezaktywowana przez administratora."}
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
          </Card>
        ) : (
          <QualificationForm
            organizationId={organization.id}
            customFields={organization.custom_fields}
          />
        )}
      </main>
      <footer className="border-t border-ll-gray-light bg-ll-white py-6 text-center text-xs text-ll-muted">
        © {new Date().getFullYear()} Metabolic AI · LongLife
      </footer>
    </div>
  );
}
