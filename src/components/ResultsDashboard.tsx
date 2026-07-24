"use client";

import { PatientResultsPdfDocument } from "@/components/PatientResultsPdfDocument";
import { Button } from "@/components/ui/Button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/Card";
import { registerPdfFonts } from "@/lib/pdf/registerFonts";
import {
  BIOMARKER_INFO,
  MEDICAL_DISCLAIMER,
  buildPatientClinicalSummary,
  type ClinicalComment,
} from "@/utils/clinicalComments";
import type { QualificationResult } from "@/utils/qualificationEngine";
import type { BloodMarkersFormValues, DemographicsFormValues } from "@/utils/schema";
import { cn } from "@/utils/cn";
import { pdf } from "@react-pdf/renderer";
import { format } from "date-fns";
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  Info,
  Loader2,
} from "lucide-react";
import { useState } from "react";

type ResultsDashboardProps = {
  qualification: QualificationResult;
  demographics: DemographicsFormValues;
  bloodMarkers: BloodMarkersFormValues;
  patientUuid?: string;
  isSubmitting: boolean;
  onRestart: () => void;
};

function formatScore(value: number, decimals = 1): string {
  return value.toFixed(decimals).replace(".", ",");
}

function InfoTip({ infoKey }: { infoKey: keyof typeof BIOMARKER_INFO }) {
  const [open, setOpen] = useState(false);
  const info = BIOMARKER_INFO[infoKey];
  if (!info) return null;

  return (
    <span className="relative inline-flex">
      <button
        type="button"
        aria-label={`Informacja o badaniu: ${info.title}`}
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className="inline-flex h-5 w-5 items-center justify-center rounded-full text-ll-blue hover:bg-ll-soft-blue"
      >
        <Info className="h-3.5 w-3.5" />
      </button>
      {open && (
        <span className="absolute left-0 top-6 z-20 w-64 rounded-xl border border-ll-gray-light bg-ll-white p-3 text-left shadow-elevated sm:w-72">
          <p className="text-xs font-semibold text-ll-navy">{info.title}</p>
          <p className="mt-1 text-xs leading-relaxed text-ll-navy/75">
            {info.description}
          </p>
          <button
            type="button"
            className="mt-2 text-[11px] font-medium text-ll-blue"
            onClick={() => setOpen(false)}
          >
            Zamknij
          </button>
        </span>
      )}
    </span>
  );
}

function CommentList({ comments }: { comments: ClinicalComment[] }) {
  if (comments.length === 0) return null;
  return (
    <div className="space-y-2">
      {comments.map((comment, index) => (
        <div
          key={index}
          className={cn(
            "rounded-xl border px-3 py-2.5 text-sm leading-relaxed",
            comment.severity === "urgent"
              ? "border-ll-red/25 bg-ll-red/5 text-ll-navy"
              : comment.severity === "attention"
                ? "border-amber-200 bg-amber-50/60 text-ll-navy"
                : "border-ll-blue/20 bg-ll-soft-blue/40 text-ll-navy",
          )}
        >
          {comment.severity !== "info" && (
            <AlertTriangle
              className={cn(
                "mb-1.5 h-3.5 w-3.5",
                comment.severity === "urgent" ? "text-ll-red" : "text-amber-600",
              )}
            />
          )}
          <p>{comment.text}</p>
        </div>
      ))}
    </div>
  );
}

function CarelessRespondingView({
  onRestart,
  isSubmitting,
}: {
  onRestart: () => void;
  isSubmitting: boolean;
}) {
  return (
    <div className="mx-auto max-w-lg">
      <Card className="border-ll-blue/20 bg-gradient-to-b from-ll-soft-blue/40 to-ll-white text-center shadow-elevated">
        <CardHeader className="mx-auto mb-2 flex flex-col items-center space-y-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-ll-soft-blue">
            <Info className="h-7 w-7 text-ll-blue" strokeWidth={1.75} />
          </div>
          <CardTitle className="text-xl text-ll-navy">
            Potrzebujemy Twojej uwagi
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-4 text-sm leading-relaxed text-ll-navy/80">
            <p>
              Zależy nam na jak najdokładniejszym zrozumieniu Twojego stanu zdrowia.
              Nasz system algorytmiczny odnotował pewne niespójności w sposobie
              wypełnienia kwestionariusza psychometrycznego, co utrudnia nam precyzyjną
              ocenę.
            </p>
            <p>
              Abyśmy mogli zaproponować Ci najbardziej adekwatne i bezpieczne wsparcie,
              prosimy o ponowne wypełnienie formularza. Poświęć chwilę na uważne
              przeczytanie każdego pytania i zaznacz odpowiedź, która w tym momencie
              najwierniej odzwierciedla Twoje samopoczucie.
            </p>
          </div>
          <Button
            type="button"
            className="w-full sm:w-auto"
            onClick={onRestart}
            disabled={isSubmitting}
          >
            Wypełnij ponownie
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}

function ResultRow({
  label,
  value,
  infoKey,
}: {
  label: string;
  value: string;
  infoKey?: keyof typeof BIOMARKER_INFO;
}) {
  return (
    <div className="flex items-start justify-between gap-3 rounded-lg bg-ll-gray/40 px-3 py-2.5">
      <div className="flex items-center gap-1.5">
        <dt className="text-xs text-ll-muted">{label}</dt>
        {infoKey && <InfoTip infoKey={infoKey} />}
      </div>
      <dd className="text-sm font-medium text-ll-navy">{value}</dd>
    </div>
  );
}

export function ResultsDashboard({
  qualification,
  demographics,
  bloodMarkers,
  patientUuid,
  isSubmitting,
  onRestart,
}: ResultsDashboardProps) {
  const {
    qualified,
    cbiScores,
    cbiClinicalComment,
    bloodMetrics,
    dataQualityFlags,
  } = qualification;

  const [isExporting, setIsExporting] = useState(false);

  const hasDataQualityIssues = dataQualityFlags.length > 0;

  if (hasDataQualityIssues) {
    return (
      <CarelessRespondingView onRestart={onRestart} isSubmitting={isSubmitting} />
    );
  }

  const clinical = buildPatientClinicalSummary(
    demographics,
    bloodMarkers,
    bloodMetrics,
  );

  const cbiSeverityClass =
    cbiScores.total >= 100
      ? "text-ll-red"
      : cbiScores.total >= 75
        ? "text-ll-red/80"
        : cbiScores.total >= 50
          ? "text-ll-blue"
          : "text-ll-navy";

  async function downloadPdf() {
    setIsExporting(true);
    try {
      registerPdfFonts();
      const blob = await pdf(
        <PatientResultsPdfDocument
          demographics={demographics}
          bloodMarkers={bloodMarkers}
          qualification={qualification}
          clinical={clinical}
          generatedAt={format(new Date(), "dd.MM.yyyy HH:mm")}
        />,
      ).toBlob();

      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `raport-kwalifikacja-${format(new Date(), "yyyy-MM-dd")}.pdf`;
      link.click();
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Patient PDF export failed:", error);
      alert("Nie udało się wygenerować PDF. Spróbuj ponownie.");
    } finally {
      setIsExporting(false);
    }
  }

  return (
    <div className="space-y-6">
      <Card
        className={cn(
          qualified
            ? "border-ll-blue/30 bg-gradient-to-br from-ll-soft-blue to-ll-white"
            : "border-ll-gray-light bg-ll-gray/50",
        )}
      >
        <div className="flex items-start gap-4">
          {qualified ? (
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-ll-blue-dark">
              <CheckCircle2 className="h-5 w-5 text-ll-white" />
            </div>
          ) : (
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-ll-gray-light">
              <Info className="h-5 w-5 text-ll-muted" />
            </div>
          )}
          <div className="space-y-2">
            <h2 className="text-xl font-semibold text-ll-navy">
              {qualified
                ? "Kwalifikujesz się do warsztatów Lifestyle Medicine"
                : "Nie spełniasz obecnie kryteriów kwalifikacji do programu"}
            </h2>
            <p className="text-sm leading-relaxed text-ll-navy/70">
              {qualified ? (
                <>
                  Na podstawie wprowadzonych danych spełniasz wstępne kryteria udziału.
                  Nasz zespół może skontaktować się w sprawie warsztatów. To wstępna
                  ocena kwalifikacyjna — nie zastępuje konsultacji lekarskiej.
                </>
              ) : (
                <>
                  Na podstawie wprowadzonych danych nie przekroczono progów kwalifikacji.
                  Zachęcamy do dalszej profilaktyki i regularnych badań kontrolnych u
                  lekarza prowadzącego.
                </>
              )}
            </p>
          </div>
        </div>
      </Card>

      <Card className="border-emerald-200 bg-emerald-50/30">
        <CardHeader>
          <CardTitle className="text-base">Wskaźnik Wiarygodności Psychometrycznej</CardTitle>
          <CardDescription>Weryfikacja jakości odpowiedzi w kwestionariuszu</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-3">
            <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />
            <p className="text-sm font-medium text-ll-navy">
              Dane ankietowe wysokiej jakości
            </p>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Wynik CBI</CardTitle>
          <CardDescription>
            Copenhagen Burnout Inventory — średnia arytmetyczna (13 pytań)
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="rounded-xl border border-ll-gray-light bg-ll-gray/30 p-4">
              <p className="text-xs text-ll-muted">Wypalenie osobiste</p>
              <p className="text-2xl font-semibold text-ll-navy">
                {formatScore(cbiScores.personalBurnout)}
              </p>
            </div>
            <div className="rounded-xl border border-ll-gray-light bg-ll-gray/30 p-4">
              <p className="text-xs text-ll-muted">Wypalenie związane z pracą</p>
              <p className="text-2xl font-semibold text-ll-navy">
                {formatScore(cbiScores.workBurnout)}
              </p>
            </div>
            <div className="rounded-xl border border-ll-blue/20 bg-ll-soft-blue/60 p-4">
              <p className="text-xs text-ll-muted">Wynik całkowity</p>
              <p className={cn("text-2xl font-bold", cbiSeverityClass)}>
                {formatScore(cbiScores.total)}
              </p>
            </div>
          </div>
          <div className="rounded-xl border border-ll-gray-light bg-ll-soft-blue/30 p-4">
            <p className="text-sm font-semibold text-ll-navy">Komentarz</p>
            <p className="mt-1 text-sm leading-relaxed text-ll-navy/75">
              {cbiClinicalComment}
            </p>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Morfologia</CardTitle>
          <CardDescription>
            Hemoglobina i MCV — kliknij ikonę informacji przy parametrze, aby przeczytać
            opis badania
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <dl className="grid gap-3 sm:grid-cols-2">
            <ResultRow
              label="Hemoglobina (Hb)"
              value={`${formatScore(bloodMarkers.hemoglobin, 2)} g/dL`}
              infoKey="hemoglobin"
            />
            <ResultRow
              label="MCV"
              value={`${formatScore(bloodMarkers.mcv, 1)} fL`}
              infoKey="mcv"
            />
          </dl>
          <CommentList comments={clinical.morphology} />
          {clinical.morphology.length > 0 && (
            <p className="text-xs leading-relaxed text-ll-muted">{MEDICAL_DISCLAIMER}</p>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Lipidogram</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <dl className="grid gap-3 sm:grid-cols-2">
            <ResultRow
              label="Cholesterol całkowity"
              value={`${formatScore(bloodMarkers.totalCholesterol, 1)} mg/dL`}
              infoKey="totalCholesterol"
            />
            <ResultRow
              label="LDL"
              value={`${formatScore(bloodMarkers.ldlCholesterol, 1)} mg/dL`}
              infoKey="ldlCholesterol"
            />
            <ResultRow
              label="HDL"
              value={`${formatScore(bloodMarkers.hdlCholesterol, 1)} mg/dL`}
              infoKey="hdlCholesterol"
            />
            <ResultRow
              label="Trójglicerydy"
              value={`${formatScore(bloodMarkers.triglycerides, 1)} mg/dL`}
              infoKey="triglycerides"
            />
            <ResultRow
              label="Stosunek TG/HDL"
              value={formatScore(bloodMetrics.tgHdlRatio, 2)}
              infoKey="tgHdlRatio"
            />
          </dl>
          {clinical.lipid && <CommentList comments={[clinical.lipid]} />}
          {clinical.lipid && (
            <p className="text-xs leading-relaxed text-ll-muted">{MEDICAL_DISCLAIMER}</p>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">HbA1c</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <ResultRow
            label="Hemoglobina glikowana"
            value={`${formatScore(bloodMarkers.hba1c, 2)}%`}
            infoKey="hba1c"
          />
          {clinical.hba1c && <CommentList comments={[clinical.hba1c]} />}
          {clinical.hba1c && (
            <p className="text-xs leading-relaxed text-ll-muted">{MEDICAL_DISCLAIMER}</p>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Tarczyca</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <dl className="grid gap-3 sm:grid-cols-2">
            <ResultRow
              label="TSH"
              value={`${formatScore(bloodMarkers.tsh, 2)} µIU/mL`}
              infoKey="tsh"
            />
            <ResultRow
              label="fT3"
              value={`${formatScore(bloodMarkers.ft3, 2)} pg/mL`}
              infoKey="ft3"
            />
            <ResultRow
              label="fT4"
              value={`${formatScore(bloodMarkers.ft4, 2)} ng/dL`}
              infoKey="ft4"
            />
          </dl>
          <CommentList comments={clinical.thyroid.comments} />
          <div className="rounded-xl border border-ll-gray-light bg-ll-gray/40 px-3 py-2.5 text-sm leading-relaxed text-ll-navy/80">
            <p className="font-semibold text-ll-navy">Czy wiesz, że?</p>
            <p className="mt-1">{clinical.thyroid.tip}</p>
          </div>
          <p className="text-xs leading-relaxed text-ll-muted">{MEDICAL_DISCLAIMER}</p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">DHEA-S</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <ResultRow
            label="DHEA-S"
            value={`${formatScore(bloodMarkers.dheaS, 1)} µg/dL (dolna granica: ${clinical.dheaSLowerLimit})`}
            infoKey="dheaS"
          />
          {clinical.dheaS && <CommentList comments={[clinical.dheaS]} />}
          {clinical.dheaS && (
            <p className="text-xs leading-relaxed text-ll-muted">{MEDICAL_DISCLAIMER}</p>
          )}
        </CardContent>
      </Card>

      {patientUuid && (
        <p className="text-center text-xs text-ll-muted">
          Identyfikator pseudonimowy: {patientUuid}
        </p>
      )}

      <div className="flex flex-col items-center justify-center gap-3 pt-2 sm:flex-row">
        <Button
          type="button"
          onClick={() => void downloadPdf()}
          disabled={isExporting || isSubmitting}
        >
          {isExporting ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Generowanie PDF...
            </>
          ) : (
            <>
              <Download className="mr-2 h-4 w-4" />
              Pobierz raport PDF
            </>
          )}
        </Button>
        <Button variant="outline" onClick={onRestart} disabled={isSubmitting}>
          Wypełnij formularz ponownie
        </Button>
      </div>
    </div>
  );
}
