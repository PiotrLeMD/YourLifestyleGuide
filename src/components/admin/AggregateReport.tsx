"use client";

import { ReportPdfDocument } from "@/components/admin/ReportPdfDocument";
import { registerPdfFonts } from "@/lib/pdf/registerFonts";
import { Button } from "@/components/ui/Button";
import { fetchOrganizationAssessments } from "@/services/organizationService";
import type { Organization } from "@/types/organization";
import { computeReportStats } from "@/utils/reportStats";
import { pdf } from "@react-pdf/renderer";
import { format } from "date-fns";
import { Download, Loader2, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

type AggregateReportModalProps = {
  organization: Organization;
  onClose: () => void;
};

const CBI_COLORS = ["#10b981", "#f59e0b", "#f97316", "#ef4444"];
const GENDER_COLORS = ["#ec4899", "#4471f6", "#b4bbd0"];

export function AggregateReportModal({ organization, onClose }: AggregateReportModalProps) {
  const [isLoading, setIsLoading] = useState(true);
  const [isExporting, setIsExporting] = useState(false);
  const reportRef = useRef<HTMLDivElement>(null);
  const [stats, setStats] = useState<ReturnType<typeof computeReportStats> | null>(null);

  useEffect(() => {
    async function load() {
      setIsLoading(true);
      const assessments = await fetchOrganizationAssessments(organization.id);
      setStats(computeReportStats(assessments));
      setIsLoading(false);
    }
    void load();
  }, [organization.id]);

  const genderData = stats
    ? [
        { name: "Kobiety", value: stats.gender.female },
        { name: "Mężczyźni", value: stats.gender.male },
        ...(stats.gender.unknown > 0
          ? [{ name: "Brak danych", value: stats.gender.unknown }]
          : []),
      ].filter((d) => d.value > 0)
    : [];

  const cbiData = stats?.cbiBands.map((b) => ({
    name: b.label,
    count: b.count,
    percent: b.percent,
  }));

  async function exportPdf() {
    if (!stats) return;
    setIsExporting(true);

    try {
      registerPdfFonts();

      const blob = await pdf(
        <ReportPdfDocument
          organizationName={organization.name}
          stats={stats}
          generatedAt={format(new Date(), "dd.MM.yyyy HH:mm")}
        />,
      ).toBlob();

      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `raport-${organization.name.replace(/\s+/g, "-").toLowerCase()}.pdf`;
      link.click();
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Report PDF export failed:", error);
      alert("Nie udało się wyeksportować raportu.");
    } finally {
      setIsExporting(false);
    }
  }

  function handlePrint() {
    window.print();
  }

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-ll-navy/50 p-4 backdrop-blur-sm">
      <div className="my-8 w-full max-w-4xl rounded-2xl bg-ll-white shadow-elevated">
        <div className="flex items-center justify-between border-b border-ll-gray-light px-6 py-4">
          <div>
            <h2 className="text-lg font-semibold text-ll-navy">
              Raport zbiorczy — {organization.name}
            </h2>
            <p className="text-sm text-ll-muted">
              Podsumowanie wyników ankiet kwalifikacyjnych
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              className="h-9 text-xs print:hidden"
              onClick={handlePrint}
            >
              Drukuj
            </Button>
            <Button
              type="button"
              variant="outline"
              className="h-9 text-xs print:hidden"
              onClick={() => void exportPdf()}
              disabled={isExporting || !stats}
            >
              {isExporting ? (
                <Loader2 className="mr-1 h-3.5 w-3.5 animate-spin" />
              ) : (
                <Download className="mr-1 h-3.5 w-3.5" />
              )}
              PDF
            </Button>
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg p-2 text-ll-muted hover:bg-ll-gray print:hidden"
              aria-label="Zamknij"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        <div ref={reportRef} className="space-y-8 p-6">
          {isLoading ? (
            <div className="flex items-center justify-center py-16">
              <Loader2 className="h-8 w-8 animate-spin text-ll-blue" />
            </div>
          ) : !stats || stats.total === 0 ? (
            <div className="py-16 text-center text-ll-muted">
              Brak wypełnionych ankiet dla tej organizacji.
            </div>
          ) : (
            <>
              <div className="grid gap-4 sm:grid-cols-4">
                <StatCard label="Łącznie ankiet" value={stats.total} />
                <StatCard
                  label="Kwalifikacja (+)"
                  value={stats.criticalIndicators.qualified}
                  suffix={`(${Math.round((stats.criticalIndicators.qualified / stats.total) * 100)}%)`}
                />
                <StatCard
                  label="TG/HDL > 2,0"
                  value={stats.criticalIndicators.tgHdlHigh}
                  suffix="osób"
                />
                <StatCard
                  label="HbA1c ≥ 5,7%"
                  value={stats.criticalIndicators.hba1cHigh}
                  suffix="osób"
                />
              </div>

              <div className="grid gap-6 lg:grid-cols-2">
                <ChartCard title="Podział demograficzny (płeć)">
                  <ResponsiveContainer width="100%" height={220}>
                    <PieChart>
                      <Pie
                        data={genderData}
                        dataKey="value"
                        nameKey="name"
                        cx="50%"
                        cy="50%"
                        outerRadius={80}
                        label={({ name, percent }) =>
                          `${name} ${((percent ?? 0) * 100).toFixed(0)}%`
                        }
                      >
                        {genderData.map((_, index) => (
                          <Cell
                            key={index}
                            fill={GENDER_COLORS[index % GENDER_COLORS.length]}
                          />
                        ))}
                      </Pie>
                      <Tooltip />
                      <Legend />
                    </PieChart>
                  </ResponsiveContainer>
                </ChartCard>

                <ChartCard title="Grupy wiekowe">
                  <ResponsiveContainer width="100%" height={220}>
                    <BarChart data={stats.ageGroups}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#efefef" />
                      <XAxis dataKey="label" tick={{ fontSize: 11 }} />
                      <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                      <Tooltip />
                      <Bar dataKey="count" fill="#4471f6" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </ChartCard>
              </div>

              <ChartCard title="Poziomy wypalenia CBI">
                <ResponsiveContainer width="100%" height={240}>
                  <BarChart data={cbiData} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" stroke="#efefef" />
                    <XAxis type="number" allowDecimals={false} tick={{ fontSize: 11 }} />
                    <YAxis
                      type="category"
                      dataKey="name"
                      width={140}
                      tick={{ fontSize: 10 }}
                    />
                    <Tooltip
                      formatter={(value, _name, props) => [
                        `${value} os. (${(props.payload as { percent: number }).percent}%)`,
                        "Liczba",
                      ]}
                    />
                    <Bar dataKey="count" radius={[0, 4, 4, 0]}>
                      {cbiData?.map((_, index) => (
                        <Cell
                          key={index}
                          fill={CBI_COLORS[index % CBI_COLORS.length]}
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </ChartCard>

              <div className="rounded-xl border border-ll-gray-light bg-ll-gray/30 p-4 text-sm text-ll-muted">
                <p>
                  <strong className="text-ll-navy">Wskaźniki krytyczne:</strong>{" "}
                  Stosunek TG/HDL &gt; 2,0 (proxy insulinooporności / HOMA-IR), HbA1c ≥
                  5,7%. Problemy jakości danych (flagi):{" "}
                  {stats.criticalIndicators.dataQualityIssues} ankiet.
                </p>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

function StatCard({
  label,
  value,
  suffix,
}: {
  label: string;
  value: number;
  suffix?: string;
}) {
  return (
    <div className="rounded-xl border border-ll-gray-light bg-ll-white p-4 shadow-card">
      <p className="text-xs font-medium uppercase tracking-wide text-ll-muted">{label}</p>
      <p className="mt-1 text-2xl font-bold text-ll-navy">
        {value}
        {suffix && (
          <span className="ml-1 text-sm font-normal text-ll-muted">{suffix}</span>
        )}
      </p>
    </div>
  );
}

function ChartCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-xl border border-ll-gray-light bg-ll-white p-4 shadow-card">
      <h3 className="mb-4 text-sm font-semibold text-ll-navy">{title}</h3>
      {children}
    </div>
  );
}
