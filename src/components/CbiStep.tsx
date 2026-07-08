"use client";

import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/Card";
import { errorTextClass, radioInputClass, radioOptionClass } from "@/components/ui/formStyles";
import { getCbiFormItems } from "@/utils/qualificationEngine";
import type { QualificationFormInput } from "@/utils/schema";
import { cn } from "@/utils/cn";
import { useEffect, type MutableRefObject } from "react";
import { FieldErrors, UseFormRegister } from "react-hook-form";

type CbiStepProps = {
  register: UseFormRegister<QualificationFormInput>;
  errors: FieldErrors<QualificationFormInput>;
  startTimeRef: MutableRefObject<number | null>;
};

export function CbiStep({ register, errors, startTimeRef }: CbiStepProps) {
  useEffect(() => {
    if (startTimeRef.current === null) {
      startTimeRef.current = Date.now();
    }
  }, [startTimeRef]);

  const formItems = getCbiFormItems();

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Krok 2: Copenhagen Burnout Inventory (CBI)</CardTitle>
          <CardDescription>
            Odpowiedz na poniższe pytania dotyczące wypalenia zawodowego.
            Skala obejmuje 13 pytań z dwóch podskal: wypalenie osobiste (6 pytań)
            oraz wypalenie związane z pracą (7 pytań).
          </CardDescription>
        </CardHeader>
      </Card>

      {formItems.map((item, index) => (
        <Card key={item.kind === "iri" ? "iri" : item.id}>
          <fieldset className="space-y-4">
            <legend className="text-sm font-medium text-ll-navy">
              {index + 1}. {item.text}
              {item.kind === "cbi" && item.reversed && (
                <span className="mt-1 block text-xs font-normal text-ll-red">
                  Pytanie z odwróconą punktacją
                </span>
              )}
            </legend>
            <div className="space-y-2">
              {item.options.map((option) => (
                <label key={option.value} className={cn(radioOptionClass)}>
                  <input
                    type="radio"
                    value={option.value}
                    className={radioInputClass}
                    {...(item.kind === "iri"
                      ? register("iri")
                      : register(`cbi.${item.id}`))}
                  />
                  <span className="text-sm text-ll-navy">{option.label}</span>
                </label>
              ))}
            </div>
            {item.kind === "iri"
              ? errors.iri && (
                  <p className={errorTextClass}>Wybierz jedną z odpowiedzi.</p>
                )
              : errors.cbi?.[item.id] && (
                  <p className={errorTextClass}>Wybierz jedną z odpowiedzi.</p>
                )}
          </fieldset>
        </Card>
      ))}
    </div>
  );
}
