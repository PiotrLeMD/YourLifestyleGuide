"use client";

import { Button } from "@/components/ui/Button";
import { getLinkStatus, getSurveyUrl, updateOrganization } from "@/services/organizationService";
import type { OrganizationWithStats } from "@/types/organization";
import { format, parseISO } from "date-fns";
import { BarChart3, Check, Copy, ToggleLeft, ToggleRight } from "lucide-react";
import dynamic from "next/dynamic";
import { useState } from "react";

const InvitationGenerator = dynamic(
  () =>
    import("@/components/admin/InvitationGenerator").then((mod) => mod.InvitationGenerator),
  {
    ssr: false,
    loading: () => (
      <Button type="button" variant="outline" className="h-8 px-2.5 text-xs" disabled>
        Zaproszenie
      </Button>
    ),
  },
);

const AggregateReportModal = dynamic(
  () =>
    import("@/components/admin/AggregateReport").then((mod) => mod.AggregateReportModal),
  { ssr: false },
);

type OrganizationTableProps = {
  organizations: OrganizationWithStats[];
  onRefresh: () => void;
};

function StatusBadge({ status }: { status: "active" | "inactive" | "expired" }) {
  const styles = {
    active: "bg-emerald-50 text-emerald-700 border-emerald-200",
    inactive: "bg-ll-gray text-ll-muted border-ll-gray-light",
    expired: "bg-amber-50 text-amber-700 border-amber-200",
  };
  const labels = {
    active: "Aktywny",
    inactive: "Nieaktywny",
    expired: "Wygasły",
  };

  return (
    <span
      className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-medium ${styles[status]}`}
    >
      {labels[status]}
    </span>
  );
}

export function OrganizationTable({ organizations, onRefresh }: OrganizationTableProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [reportOrg, setReportOrg] = useState<OrganizationWithStats | null>(null);
  const [togglingId, setTogglingId] = useState<string | null>(null);

  async function copyLink(orgId: string) {
    const url = getSurveyUrl(orgId);
    await navigator.clipboard.writeText(url);
    setCopiedId(orgId);
    setTimeout(() => setCopiedId(null), 2000);
  }

  async function toggleActive(org: OrganizationWithStats) {
    setTogglingId(org.id);
    await updateOrganization(org.id, { is_active: !org.is_active });
    setTogglingId(null);
    onRefresh();
  }

  if (organizations.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-ll-muted/30 bg-ll-white px-6 py-12 text-center">
        <p className="text-sm text-ll-muted">
          Brak organizacji. Dodaj pierwszą firmę za pomocą formularza powyżej.
        </p>
      </div>
    );
  }

  return (
    <>
      <div className="overflow-hidden rounded-xl border border-ll-gray-light bg-ll-white shadow-card">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[800px] text-left text-sm">
            <thead>
              <tr className="border-b border-ll-gray-light bg-ll-gray/50">
                <th className="px-4 py-3 font-semibold text-ll-navy">Organizacja</th>
                <th className="px-4 py-3 font-semibold text-ll-navy">Ankiety</th>
                <th className="px-4 py-3 font-semibold text-ll-navy">Status</th>
                <th className="px-4 py-3 font-semibold text-ll-navy">Wygasa</th>
                <th className="px-4 py-3 font-semibold text-ll-navy">Akcje</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ll-gray-light">
              {organizations.map((org) => {
                const status = getLinkStatus(org);
                return (
                  <tr key={org.id} className="hover:bg-ll-gray/30">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        {org.logo_url ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={org.logo_url}
                            alt=""
                            className="h-8 w-8 rounded object-contain"
                          />
                        ) : (
                          <div className="flex h-8 w-8 items-center justify-center rounded bg-ll-soft-blue text-xs font-bold text-ll-blue">
                            {org.name.charAt(0).toUpperCase()}
                          </div>
                        )}
                        <span className="font-medium text-ll-navy">{org.name}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-ll-navy">{org.survey_count}</td>
                    <td className="px-4 py-3">
                      <StatusBadge status={status} />
                    </td>
                    <td className="px-4 py-3 text-ll-muted">
                      {org.expires_at
                        ? format(parseISO(org.expires_at), "dd.MM.yyyy HH:mm")
                        : "Bez limitu"}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap items-center gap-2">
                        <Button
                          type="button"
                          variant="outline"
                          className="h-8 px-2.5 text-xs"
                          onClick={() => copyLink(org.id)}
                        >
                          {copiedId === org.id ? (
                            <>
                              <Check className="mr-1 h-3.5 w-3.5 text-emerald-600" />
                              Skopiowano
                            </>
                          ) : (
                            <>
                              <Copy className="mr-1 h-3.5 w-3.5" />
                              Link
                            </>
                          )}
                        </Button>

                        <InvitationGenerator organization={org} />

                        <Button
                          type="button"
                          variant="outline"
                          className="h-8 px-2.5 text-xs"
                          onClick={() => setReportOrg(org)}
                        >
                          <BarChart3 className="mr-1 h-3.5 w-3.5" />
                          Raport
                        </Button>

                        <Button
                          type="button"
                          variant="outline"
                          className="h-8 px-2.5 text-xs"
                          onClick={() => toggleActive(org)}
                          disabled={togglingId === org.id}
                        >
                          {org.is_active ? (
                            <ToggleRight className="mr-1 h-3.5 w-3.5 text-emerald-600" />
                          ) : (
                            <ToggleLeft className="mr-1 h-3.5 w-3.5" />
                          )}
                          {org.is_active ? "Wyłącz" : "Włącz"}
                        </Button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {reportOrg && (
        <AggregateReportModal
          organization={reportOrg}
          onClose={() => setReportOrg(null)}
        />
      )}
    </>
  );
}
