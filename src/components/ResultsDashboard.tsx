"use client";

import { Button } from "@/components/ui/Button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/Card";
import {
  CRITERION_LABELS,
  getFlaggedBiomarkers,
  type QualificationResult,
} from "@/utils/qualificationEngine";
import type { BloodMarkersFormValues, DemographicsFormValues } from "@/utils/schema";
import { AlertTriangle, CheckCircle2, Info } from "lucide-react";
import { cn } from "@/utils/cn";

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
    metCriteria,
    cbiScores,
    cbiClinicalComment,
    bloodMetrics,
    dheaSLowerLimit,
    dataQualityFlags,
  } = qualification;

  const hasDataQualityIssues = dataQualityFlags.length > 0;

  if (hasDataQualityIssues) {
    return (
      <CarelessRespondingView onRestart={onRestart} isSubmitting={isSubmitting} />
    );
  }

  const flaggedBiomarkers = getFlaggedBiomarkers(
    demographics,
    bloodMarkers,
    bloodMetrics,
    dheaSLowerLimit,
  );

  const cbiSeverityClass =
    cbiScores.total >= 100
      ? "text-ll-red"
      : cbiScores.total >= 75
        ? "text-ll-red/80"
        : cbiScores.total >= 50
          ? "text-ll-blue"
          : "text-ll-navy";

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
                : "Nie spełniasz kryteriów kwalifikacji do programu"}
            </h2>
            <p className="text-sm leading-relaxed text-ll-navy/70">
              {qualified ? (
                <>
                  Przekroczyłeś/aś co najmniej jeden próg EBM wymagający flagowania.
                  Nasz zespół skontaktuje się w sprawie udziału w warsztatach. To
                  wstępna ocena kwalifikacyjna — nie zastępuje konsultacji lekarskiej.
                </>
              ) : (
                <>
                  Żaden z progów EBM nie został przekroczony. Zachęcamy do dalszej
                  profilaktyki i regularnych badań kontrolnych u lekarza prowadzącego.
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
            <p className="text-sm font-semibold text-ll-navy">Komentarz kliniczny</p>
            <p className="mt-1 text-sm leading-relaxed text-ll-navy/75">
              {cbiClinicalComment}
            </p>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Podsumowanie biomarkerów</CardTitle>
          <CardDescription>
            Wskaźnik TG/HDL oraz parametry przekraczające progi EBM
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div
            className={cn(
              "rounded-xl border p-4",
              bloodMetrics.tgHdlRatio > 2.0
                ? "border-ll-red/30 bg-ll-red/5"
                : "border-ll-gray-light bg-ll-gray/30",
            )}
          >
            <p className="text-sm text-ll-muted">Stosunek TG / HDL</p>
            <p
              className={cn(
                "text-2xl font-semibold",
                bloodMetrics.tgHdlRatio > 2.0 ? "text-ll-red" : "text-ll-navy",
              )}
            >
              {formatScore(bloodMetrics.tgHdlRatio, 2)}
            </p>
            {bloodMetrics.tgHdlRatio > 2.0 && (
              <p className="mt-1 text-xs font-medium text-ll-red">
                Próg EBM przekroczony (&gt; 2,0)
              </p>
            )}
          </div>

          {flaggedBiomarkers.length > 0 ? (
            <div className="space-y-2">
              <p className="flex items-center gap-2 text-sm font-semibold text-ll-red">
                <AlertTriangle className="h-4 w-4" />
                Parametry poza progami EBM
              </p>
              <ul className="space-y-2">
                {flaggedBiomarkers.map((flag) => (
                  <li
                    key={flag.key}
                    className="rounded-xl border border-ll-red/20 bg-ll-red/5 px-4 py-3"
                  >
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="text-sm font-medium text-ll-navy">{flag.label}</span>
                      <span className="text-sm font-bold text-ll-red">{flag.value}</span>
                    </div>
                    <p className="mt-1 text-xs text-ll-navy/60">{flag.reason}</p>
                  </li>
                ))}
              </ul>
            </div>
          ) : (
            <p className="text-sm text-ll-muted">
              Żaden biomarker nie przekroczył progów EBM.
            </p>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Kryteria kwalifikacyjne EBM</CardTitle>
          <CardDescription>
            Kwalifikacja przy spełnieniu co najmniej jednego warunku
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ul className="space-y-2.5">
            {(Object.entries(CRITERION_LABELS) as [keyof typeof CRITERION_LABELS, string][]).map(
              ([key, label]) => {
                const met = metCriteria.includes(key);
                return (
                  <li key={key} className="flex items-center gap-3 text-sm">
                    <span
                      className={cn(
                        "h-2 w-2 shrink-0 rounded-full",
                        met ? "bg-ll-red" : "bg-ll-muted/50",
                      )}
                    />
                    <span className={cn(met ? "font-semibold text-ll-navy" : "text-ll-muted")}>
                      {label}
                    </span>
                  </li>
                );
              },
            )}
          </ul>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Wprowadzone wyniki badań</CardTitle>
        </CardHeader>
        <CardContent>
          <dl className="grid gap-4 text-sm sm:grid-cols-2">
            {[
              ["Hemoglobina", `${formatScore(bloodMarkers.hemoglobin, 2)} g/dL`],
              ["Cholesterol całkowity", `${formatScore(bloodMarkers.totalCholesterol, 2)} mg/dL`],
              ["LDL", `${formatScore(bloodMarkers.ldlCholesterol, 2)} mg/dL`],
              ["HDL", `${formatScore(bloodMarkers.hdlCholesterol, 2)} mg/dL`],
              ["Trójglicerydy", `${formatScore(bloodMarkers.triglycerides, 2)} mg/dL`],
              ["HbA1c", `${formatScore(bloodMarkers.hba1c, 2)}%`],
              [
                "DHEA-S",
                `${formatScore(bloodMarkers.dheaS, 2)} µg/dL (norma dolna: ${dheaSLowerLimit})`,
              ],
              ["TSH", `${formatScore(bloodMarkers.tsh, 2)} µIU/mL`],
              ["fT3", `${formatScore(bloodMarkers.ft3, 2)} pg/mL`],
              ["fT4", `${formatScore(bloodMarkers.ft4, 2)} ng/dL`],
            ].map(([label, value]) => (
              <div key={label} className="rounded-lg bg-ll-gray/40 px-3 py-2">
                <dt className="text-xs text-ll-muted">{label}</dt>
                <dd className="font-medium text-ll-navy">{value}</dd>
              </div>
            ))}
          </dl>
        </CardContent>
      </Card>

      {patientUuid && (
        <p className="text-center text-xs text-ll-muted">
          Identyfikator pseudonimowy: {patientUuid}
        </p>
      )}

      <div className="flex justify-center pt-2">
        <Button variant="outline" onClick={onRestart} disabled={isSubmitting}>
          Wypełnij formularz ponownie
        </Button>
      </div>
    </div>
  );
}
