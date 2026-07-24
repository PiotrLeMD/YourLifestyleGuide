"use client";

import { BloodMarkersStep } from "@/components/BloodMarkersStep";
import { CbiStep } from "@/components/CbiStep";
import { DemographicsStep } from "@/components/DemographicsStep";
import { ProgressBar } from "@/components/ProgressBar";
import { ResultsDashboard } from "@/components/ResultsDashboard";
import { Button } from "@/components/ui/Button";
import { submitPatientData } from "@/services/supabaseClient";
import type { CustomField } from "@/types/organization";
import { buildRawAnswersArray, evaluateQualification } from "@/utils/qualificationEngine";
import {
  bloodMarkersSchema,
  buildDemographicsStepSchema,
  buildQualificationFormSchema,
  cbiStepSchema,
  type BloodMarkersFormValues,
  type CbiFormValues,
  type DemographicsFormValues,
  type QualificationFormInput,
  type QualificationFormValues,
} from "@/utils/schema";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, ArrowRight, Loader2 } from "lucide-react";
import { useMemo, useRef, useState } from "react";
import { useForm, type Resolver } from "react-hook-form";
import type { ZodTypeAny } from "zod";

const STEP_LABELS = ["Dane demograficzne", "Kwestionariusz CBI", "Markery krwi"];

const defaultCbiValues = Object.fromEntries(
  Array.from({ length: 13 }, (_, i) => [`q${i + 1}`, undefined]),
) as unknown as CbiFormValues;

type QualificationFormProps = {
  organizationId: string;
  customFields?: CustomField[];
};

export function QualificationForm({
  organizationId,
  customFields = [],
}: QualificationFormProps) {
  const [step, setStep] = useState(1);
  const [showResults, setShowResults] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [patientId, setPatientId] = useState<string | undefined>();
  const [qualificationResult, setQualificationResult] = useState<
    ReturnType<typeof evaluateQualification> | null
  >(null);
  const [submittedDemographics, setSubmittedDemographics] =
    useState<DemographicsFormValues | null>(null);
  const [submittedBloodMarkers, setSubmittedBloodMarkers] =
    useState<BloodMarkersFormValues | null>(null);
  const cbiStartTimeRef = useRef<number | null>(null);

  const formSchema = useMemo(
    () => buildQualificationFormSchema(customFields),
    [customFields],
  );

  const stepSchemas = useMemo<ZodTypeAny[]>(
    () => [
      buildDemographicsStepSchema(customFields),
      cbiStepSchema,
      bloodMarkersSchema,
    ],
    [customFields],
  );

  const form = useForm<QualificationFormInput, unknown, QualificationFormValues>({
    resolver: zodResolver(formSchema) as Resolver<
      QualificationFormInput,
      unknown,
      QualificationFormValues
    >,
    shouldUnregister: false,
    defaultValues: {
      demographics: { age: "" as unknown as number, gender: undefined },
      customData: {},
      cbi: defaultCbiValues,
      iri: undefined,
      bloodMarkers: {
        hemoglobin: "",
        mcv: "",
        totalCholesterol: "",
        ldlCholesterol: "",
        hdlCholesterol: "",
        triglycerides: "",
        hba1c: "",
        dheaS: "",
        tsh: "",
        ft3: "",
        ft4: "",
      },
    },
    mode: "onChange",
  });

  const {
    register,
    getValues,
    setValue,
    setError,
    clearErrors,
    reset,
    formState: { errors },
  } = form;

  function validateStep(currentStep: number): boolean {
    const schema = stepSchemas[currentStep - 1];

    let values: unknown;
    if (currentStep === 1) {
      values = {
        demographics: getValues("demographics"),
        customData: getValues("customData"),
      };
    } else if (currentStep === 2) {
      values = { cbi: getValues("cbi"), iri: getValues("iri") };
    } else {
      values = getValues("bloodMarkers");
    }

    const result = schema.safeParse(values);

    if (!result.success) {
      result.error.issues.forEach((issue) => {
        const [root, field, nested] = issue.path;

        if (currentStep === 2) {
          if (root === "iri") {
            setError("iri", { type: "manual", message: issue.message });
          } else if (root === "cbi" && typeof field === "string") {
            setError(`cbi.${field}` as `cbi.${keyof CbiFormValues}`, {
              type: "manual",
              message: issue.message,
            });
          }
          return;
        }

        if (currentStep === 1) {
          if (root === "demographics" && typeof field === "string") {
            setError(`demographics.${field}` as never, {
              type: "manual",
              message: issue.message,
            });
          } else if (root === "customData" && typeof field === "string") {
            setError(`customData.${field}` as never, {
              type: "manual",
              message: issue.message,
            });
          }
          return;
        }

        if (typeof root === "string") {
          setError(`bloodMarkers.${root}` as never, {
            type: "manual",
            message: issue.message,
          });
        } else if (typeof nested === "string") {
          setError(`bloodMarkers.${nested}` as never, {
            type: "manual",
            message: issue.message,
          });
        }
      });
      return false;
    }

    if (currentStep === 2) {
      clearErrors(["cbi", "iri"]);
    } else if (currentStep === 1) {
      clearErrors(["demographics", "customData"]);
    } else {
      clearErrors("bloodMarkers");
    }
    return true;
  }

  function captureCbiMetadata() {
    const cbiValues = getValues("cbi") as CbiFormValues;
    const iriValue = getValues("iri");
    const startTime = cbiStartTimeRef.current ?? Date.now();

    setValue("metadata", {
      totalCbiTimeMs: Date.now() - startTime,
      rawAnswersArray: buildRawAnswersArray(
        cbiValues,
        iriValue as QualificationFormValues["iri"],
      ),
    });
  }

  function handleNext() {
    if (!validateStep(step)) return;

    if (step === 2) {
      captureCbiMetadata();
    }

    setStep((prev) => prev + 1);
  }

  function handleBack() {
    if (step === 2) {
      cbiStartTimeRef.current = null;
    }
    setStep((prev) => prev - 1);
  }

  async function handleFinish() {
    if (!validateStep(3)) return;

    const values = getValues();
    if (!values.metadata) {
      captureCbiMetadata();
    }

    const parsed = formSchema.safeParse(getValues());

    if (!parsed.success) {
      const bloodMarkerErrors = parsed.error.issues.filter(
        (issue) => issue.path[0] === "bloodMarkers",
      );

      parsed.error.issues.forEach((issue) => {
        const [root, field] = issue.path;
        if (typeof root === "string" && typeof field === "string") {
          setError(`${root}.${field}` as never, {
            type: "manual",
            message: issue.message,
          });
        }
      });

      setSubmitError(
        bloodMarkerErrors.length > 0
          ? "Sprawdź poprawność wyników badań krwi — zaznaczone pola wymagają korekty."
          : "Nie udało się przetworzyć wcześniejszych kroków formularza. Wróć do kroku 1 lub 2 i uzupełnij brakujące pola.",
      );
      return;
    }

    setSubmitError(null);
    await onSubmit(parsed.data as QualificationFormValues);
  }

  async function onSubmit(data: QualificationFormValues) {
    setSubmitError(null);
    setIsSubmitting(true);

    try {
      const result = evaluateQualification(
        data.demographics,
        data.cbi,
        data.bloodMarkers,
        data.iri,
        data.metadata,
      );

      const submission = await submitPatientData({
        organizationId,
        demographics: data.demographics,
        customData: data.customData,
        cbi: data.cbi,
        iri: data.iri,
        bloodMarkers: data.bloodMarkers,
        metadata: data.metadata,
        qualification: result,
      }, data.metadata, result.dataQualityFlags.map((flag) => flag.id));

      setPatientId(submission.patientId);
      setQualificationResult(result);
      setSubmittedDemographics(data.demographics);
      setSubmittedBloodMarkers(data.bloodMarkers);
      setShowResults(true);
    } catch (error) {
      setSubmitError(
        error instanceof Error
          ? error.message
          : "Wystąpił nieoczekiwany błąd podczas przesyłania danych.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  function handleRestart() {
    reset();
    cbiStartTimeRef.current = null;
    setStep(1);
    setShowResults(false);
    setQualificationResult(null);
    setSubmittedDemographics(null);
    setSubmittedBloodMarkers(null);
    setPatientId(undefined);
    setSubmitError(null);
  }

  if (showResults && qualificationResult && submittedDemographics && submittedBloodMarkers) {
    return (
      <ResultsDashboard
        qualification={qualificationResult}
        demographics={submittedDemographics}
        bloodMarkers={submittedBloodMarkers}
        patientUuid={patientId}
        isSubmitting={isSubmitting}
        onRestart={handleRestart}
      />
    );
  }

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        void handleFinish();
      }}
      className="space-y-8"
      noValidate
    >
      <ProgressBar
        currentStep={step}
        totalSteps={STEP_LABELS.length}
        labels={STEP_LABELS}
      />

      {step === 1 && (
        <DemographicsStep
          register={register}
          errors={errors}
          customFields={customFields}
        />
      )}
      {step === 2 && (
        <CbiStep register={register} errors={errors} startTimeRef={cbiStartTimeRef} />
      )}
      {step === 3 && <BloodMarkersStep register={register} errors={errors} />}

      {submitError && (
        <div className="rounded-xl border border-ll-red/20 bg-ll-red/5 px-4 py-3 text-sm text-ll-red">
          {submitError}
        </div>
      )}

      <div className="flex items-center justify-between gap-4 border-t border-ll-gray-light pt-6">
        {step > 1 ? (
          <Button type="button" variant="outline" onClick={handleBack} disabled={isSubmitting}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            Wstecz
          </Button>
        ) : (
          <div />
        )}

        {step < STEP_LABELS.length ? (
          <Button type="button" onClick={handleNext}>
            Dalej
            <ArrowRight className="ml-2 h-4 w-4" />
          </Button>
        ) : (
          <Button type="submit" disabled={isSubmitting} onClick={() => setSubmitError(null)}>
            {isSubmitting ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Przetwarzanie...
              </>
            ) : (
              "Zakończ i zobacz wyniki"
            )}
          </Button>
        )}
      </div>
    </form>
  );
}
