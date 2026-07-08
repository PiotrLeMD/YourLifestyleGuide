"use client";

import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Label } from "@/components/ui/Label";
import { cn } from "@/utils/cn";
import { errorTextClass, radioInputClass, radioOptionClass } from "@/components/ui/formStyles";
import type { CustomField } from "@/types/organization";
import type { QualificationFormInput } from "@/utils/schema";
import { FieldErrors, UseFormRegister } from "react-hook-form";

type DemographicsStepProps = {
  register: UseFormRegister<QualificationFormInput>;
  errors: FieldErrors<QualificationFormInput>;
  customFields?: CustomField[];
};

const GENDER_OPTIONS = [
  { value: "female", label: "Kobieta" },
  { value: "male", label: "Mężczyzna" },
] as const;

export function DemographicsStep({
  register,
  errors,
  customFields = [],
}: DemographicsStepProps) {
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Krok 1: Dane demograficzne</CardTitle>
          <CardDescription>
            Wiek i płeć są niezbędne do prawidłowej interpretacji norm
            laboratoryjnych. Dane te są przechowywane oddzielnie od wyników
            medycznych (pseudonimizacja).
          </CardDescription>
        </CardHeader>
      </Card>

      <Card>
        <div className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="age">Wiek (w latach)</Label>
            <Input
              id="age"
              type="number"
              inputMode="numeric"
              min={18}
              max={120}
              placeholder="np. 42"
              {...register("demographics.age")}
            />
            {errors.demographics?.age && (
              <p className={errorTextClass}>
                {errors.demographics.age.message as string}
              </p>
            )}
          </div>

          <fieldset className="space-y-3">
            <legend className="text-sm font-medium text-ll-navy">Płeć</legend>
            <div className="grid gap-2 sm:grid-cols-2">
              {GENDER_OPTIONS.map((option) => (
                <label key={option.value} className={cn(radioOptionClass)}>
                  <input
                    type="radio"
                    value={option.value}
                    className={radioInputClass}
                    {...register("demographics.gender")}
                  />
                  <span className="text-sm text-ll-navy">{option.label}</span>
                </label>
              ))}
            </div>
            {errors.demographics?.gender && (
              <p className={errorTextClass}>
                {errors.demographics.gender.message as string}
              </p>
            )}
          </fieldset>

          {customFields.length > 0 && (
            <div className="space-y-4 border-t border-ll-gray-light pt-6">
              <p className="text-sm font-medium text-ll-navy">
                Dodatkowe informacje organizacji
              </p>
              {customFields.map((field) => {
                const fieldKey = `customData.${field.name}` as const;
                const fieldError = errors.customData?.[field.name];

                return (
                  <div key={field.name} className="space-y-2">
                    <Label htmlFor={field.name}>{field.name}</Label>
                    <Input
                      id={field.name}
                      type={field.type === "number" ? "number" : "text"}
                      inputMode={field.type === "number" ? "decimal" : "text"}
                      placeholder={
                        field.type === "number" ? "np. 5" : "Wpisz odpowiedź"
                      }
                      {...register(fieldKey)}
                    />
                    {fieldError && (
                      <p className={errorTextClass}>
                        {fieldError.message as string}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </Card>
    </div>
  );
}
