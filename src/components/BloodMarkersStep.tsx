"use client";

import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Label } from "@/components/ui/Label";
import type { QualificationFormInput } from "@/utils/schema";
import { errorTextClass } from "@/components/ui/formStyles";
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
};

const FIELD_GROUPS: { title: string; description?: string; fields: FieldConfig[] }[] = [
  {
    title: "Morfologia",
    fields: [
      { name: "hemoglobin", label: "Hemoglobina (Hb)", unit: "g/dL", placeholder: "np. 13,2" },
    ],
  },
  {
    title: "Lipidogram",
    description: "Aplikacja obliczy stosunek TG/HDL.",
    fields: [
      { name: "totalCholesterol", label: "Cholesterol całkowity (TC)", unit: "mg/dL", placeholder: "np. 190" },
      { name: "ldlCholesterol", label: "Cholesterol LDL", unit: "mg/dL", placeholder: "np. 110" },
      { name: "hdlCholesterol", label: "Cholesterol HDL", unit: "mg/dL", placeholder: "np. 55" },
      { name: "triglycerides", label: "Trójglicerydy (TG)", unit: "mg/dL", placeholder: "np. 120" },
    ],
  },
  {
    title: "Metabolizm glukozy",
    fields: [
      { name: "hba1c", label: "HbA1c", unit: "%", placeholder: "np. 5,6" },
    ],
  },
  {
    title: "Oś podwzgórze–przysadka–nadnercza",
    fields: [
      { name: "dheaS", label: "DHEA-S", unit: "µg/dL", placeholder: "np. 180" },
    ],
  },
  {
    title: "Tarczyca",
    fields: [
      { name: "tsh", label: "TSH", unit: "µIU/mL", placeholder: "np. 2,1" },
      { name: "ft3", label: "fT3", unit: "pg/mL", placeholder: "np. 3,2" },
      { name: "ft4", label: "fT4", unit: "ng/dL", placeholder: "np. 1,1" },
    ],
  },
];

export function BloodMarkersStep({ register, errors }: BloodMarkersStepProps) {
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Krok 3: Markery krwi</CardTitle>
          <CardDescription>
            Wprowadź wyniki badań laboratoryjnych. Na ich podstawie obliczymy
            wskaźnik TG/HDL i przeprowadzimy ocenę EBM.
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
                <Label htmlFor={field.name}>
                  {field.label}{" "}
                  <span className="font-normal text-ll-muted">({field.unit})</span>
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
