"use client";

import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Label } from "@/components/ui/Label";
import { errorTextClass } from "@/components/ui/formStyles";
import { BIOMARKER_INFO } from "@/utils/clinicalComments";
import type { QualificationFormInput } from "@/utils/schema";
import { Info } from "lucide-react";
import { useState } from "react";
import { FieldErrors, UseFormRegister } from "react-hook-form";

type BloodMarkersStepProps = {
  register: UseFormRegister<QualificationFormInput>;
  errors: FieldErrors<QualificationFormInput>;
};

type FieldConfig = {
  name: keyof QualificationFormInput["bloodMarkers"];
  label: string;
  unit: string;
  placeholder: string;
  infoKey: keyof typeof BIOMARKER_INFO;
};

const FIELD_GROUPS: { title: string; description?: string; fields: FieldConfig[] }[] = [
  {
    title: "Morfologia",
    description:
      "Wpisz wartość parametru MCV, który znajduje się wśród wyników morfologii krwi.",
    fields: [
      {
        name: "hemoglobin",
        label: "Hemoglobina (Hb)",
        unit: "g/dL",
        placeholder: "np. 13,2",
        infoKey: "hemoglobin",
      },
      {
        name: "mcv",
        label: "MCV",
        unit: "fL",
        placeholder: "np. 88",
        infoKey: "mcv",
      },
    ],
  },
  {
    title: "Lipidogram",
    description: "Aplikacja obliczy stosunek TG/HDL.",
    fields: [
      {
        name: "totalCholesterol",
        label: "Cholesterol całkowity (TC)",
        unit: "mg/dL",
        placeholder: "np. 190",
        infoKey: "totalCholesterol",
      },
      {
        name: "ldlCholesterol",
        label: "Cholesterol LDL",
        unit: "mg/dL",
        placeholder: "np. 110",
        infoKey: "ldlCholesterol",
      },
      {
        name: "hdlCholesterol",
        label: "Cholesterol HDL",
        unit: "mg/dL",
        placeholder: "np. 55",
        infoKey: "hdlCholesterol",
      },
      {
        name: "triglycerides",
        label: "Trójglicerydy (TG)",
        unit: "mg/dL",
        placeholder: "np. 120",
        infoKey: "triglycerides",
      },
    ],
  },
  {
    title: "Metabolizm glukozy",
    fields: [
      {
        name: "hba1c",
        label: "HbA1c",
        unit: "%",
        placeholder: "np. 5,6",
        infoKey: "hba1c",
      },
    ],
  },
  {
    title: "Oś podwzgórze–przysadka–nadnercza",
    fields: [
      {
        name: "dheaS",
        label: "DHEA-S",
        unit: "µg/dL",
        placeholder: "np. 180",
        infoKey: "dheaS",
      },
    ],
  },
  {
    title: "Tarczyca",
    fields: [
      {
        name: "tsh",
        label: "TSH",
        unit: "µIU/mL",
        placeholder: "np. 2,1",
        infoKey: "tsh",
      },
      {
        name: "ft3",
        label: "fT3",
        unit: "pg/mL",
        placeholder: "np. 3,2",
        infoKey: "ft3",
      },
      {
        name: "ft4",
        label: "fT4",
        unit: "ng/dL",
        placeholder: "np. 1,1",
        infoKey: "ft4",
      },
    ],
  },
];

function FieldInfo({ infoKey }: { infoKey: keyof typeof BIOMARKER_INFO }) {
  const [open, setOpen] = useState(false);
  const info = BIOMARKER_INFO[infoKey];

  return (
    <span className="relative inline-flex">
      <button
        type="button"
        aria-label={`Informacja: ${info.title}`}
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className="inline-flex h-5 w-5 items-center justify-center rounded-full text-ll-blue hover:bg-ll-soft-blue"
      >
        <Info className="h-3.5 w-3.5" />
      </button>
      {open && (
        <span className="absolute left-0 top-6 z-20 w-64 rounded-xl border border-ll-gray-light bg-ll-white p-3 text-left shadow-elevated sm:w-72">
          <p className="text-xs font-semibold text-ll-navy">{info.title}</p>
          <p className="mt-1 text-xs leading-relaxed text-ll-navy/75">{info.description}</p>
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

export function BloodMarkersStep({ register, errors }: BloodMarkersStepProps) {
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Krok 3: Markery krwi</CardTitle>
          <CardDescription>
            Wprowadź wyniki badań laboratoryjnych. Ikona informacji przy każdym
            parametrze wyjaśnia, do czego służy dane badanie.
          </CardDescription>
        </CardHeader>
      </Card>

      {FIELD_GROUPS.map((group) => (
        <Card key={group.title}>
          <CardHeader>
            <CardTitle className="text-base">{group.title}</CardTitle>
            {group.description && (
              <CardDescription>{group.description}</CardDescription>
            )}
          </CardHeader>
          <div className="grid gap-4 sm:grid-cols-2">
            {group.fields.map((field) => (
              <div key={field.name} className="space-y-2">
                <Label htmlFor={field.name} className="inline-flex items-center gap-1.5">
                  <span>
                    {field.label}{" "}
                    <span className="font-normal text-ll-muted">({field.unit})</span>
                  </span>
                  <FieldInfo infoKey={field.infoKey} />
                </Label>
                <Input
                  id={field.name}
                  inputMode="decimal"
                  placeholder={field.placeholder}
                  {...register(`bloodMarkers.${field.name}`)}
                />
                {errors.bloodMarkers?.[field.name] && (
                  <p className={errorTextClass}>
                    {errors.bloodMarkers[field.name]?.message as string}
                  </p>
                )}
              </div>
            ))}
          </div>
        </Card>
      ))}
    </div>
  );
}
