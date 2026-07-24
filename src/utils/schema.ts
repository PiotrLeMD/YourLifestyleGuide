import type { CustomField } from "@/types/organization";
import { z } from "zod";

const CBI_SCORES = [0, 25, 50, 75, 100] as const;

const cbiAnswerSchema = z.preprocess(
  (value) => {
    if (value === "" || value === undefined || value === null) return undefined;
    const num = typeof value === "number" ? value : Number(value);
    return Number.isNaN(num) ? value : num;
  },
  z
    .number({ error: "Wybierz jedną z odpowiedzi." })
    .refine(
      (value): value is (typeof CBI_SCORES)[number] =>
        (CBI_SCORES as readonly number[]).includes(value),
      { message: "Wybierz jedną z odpowiedzi." },
    ),
);

export const cbiSchema = z.object({
  q1: cbiAnswerSchema,
  q2: cbiAnswerSchema,
  q3: cbiAnswerSchema,
  q4: cbiAnswerSchema,
  q5: cbiAnswerSchema,
  q6: cbiAnswerSchema,
  q7: cbiAnswerSchema,
  q8: cbiAnswerSchema,
  q9: cbiAnswerSchema,
  q10: cbiAnswerSchema,
  q11: cbiAnswerSchema,
  q12: cbiAnswerSchema,
  q13: cbiAnswerSchema,
});

export const iriSchema = cbiAnswerSchema;

export const cbiStepSchema = z.object({
  cbi: cbiSchema,
  iri: iriSchema,
});

const decimalField = (label: string) =>
  z.preprocess(
    (value) => {
      if (typeof value === "string") {
        return value.trim().replace(",", ".");
      }
      return value;
    },
    z.coerce
      .number({
        error: `${label} musi być liczbą (dozwolone miejsca po przecinku).`,
      })
      .positive(`${label} musi być liczbą dodatnią.`),
  );

const integerField = (label: string, min: number, max: number) =>
  z.preprocess(
    (value) => {
      if (typeof value === "string") {
        return value.trim().replace(",", ".");
      }
      return value;
    },
    z.coerce
      .number({ error: `${label} musi być liczbą całkowitą.` })
      .int(`${label} musi być liczbą całkowitą.`)
      .min(min, `${label} musi być w zakresie ${min}–${max}.`)
      .max(max, `${label} musi być w zakresie ${min}–${max}.`),
  );

export const demographicsSchema = z.object({
  age: integerField("Wiek", 18, 120),
  gender: z.enum(["female", "male"], {
    error: "Wybierz płeć.",
  }),
});

export const bloodMarkersSchema = z.object({
  hemoglobin: decimalField("Hemoglobina"),
  mcv: decimalField("MCV"),
  totalCholesterol: decimalField("Cholesterol całkowity (TC)"),
  ldlCholesterol: decimalField("Cholesterol LDL"),
  hdlCholesterol: decimalField("Cholesterol HDL"),
  triglycerides: decimalField("Trójglicerydy"),
  hba1c: decimalField("HbA1c"),
  dheaS: decimalField("DHEA-S"),
  tsh: decimalField("TSH"),
  ft3: decimalField("fT3"),
  ft4: decimalField("fT4"),
});

const rawAnswersArraySchema = z.preprocess(
  (value) => {
    if (!Array.isArray(value)) return value;
    return value.map((item) => {
      if (typeof item === "number") return item;
      const num = Number(item);
      return Number.isNaN(num) ? item : num;
    });
  },
  z.array(z.number()).length(14),
);

export const metadataSchema = z.object({
  totalCbiTimeMs: z.number().nonnegative(),
  rawAnswersArray: rawAnswersArraySchema,
});

export const customDataSchema = z.record(
  z.string(),
  z.union([z.string(), z.number()]),
);

export function buildCustomFieldsSchema(fields: CustomField[]) {
  if (fields.length === 0) {
    return z.object({}).default({});
  }

  const shape: Record<string, z.ZodTypeAny> = {};

  for (const field of fields) {
    if (field.type === "number") {
      shape[field.name] = z.preprocess(
        (value) => {
          if (typeof value === "string") {
            return value.trim().replace(",", ".");
          }
          return value;
        },
        z.coerce
          .number({ error: `${field.name} musi być liczbą.` })
          .refine((v) => !Number.isNaN(v), { message: `${field.name} musi być liczbą.` }),
      );
    } else {
      shape[field.name] = z
        .string({ error: `${field.name} jest wymagane.` })
        .trim()
        .min(1, `${field.name} jest wymagane.`);
    }
  }

  return z.object(shape);
}

export function buildDemographicsStepSchema(customFields: CustomField[]) {
  return z.object({
    demographics: demographicsSchema,
    customData: buildCustomFieldsSchema(customFields),
  });
}

export const qualificationFormSchema = z.object({
  demographics: demographicsSchema,
  customData: customDataSchema.default({}),
  cbi: cbiSchema,
  iri: iriSchema,
  bloodMarkers: bloodMarkersSchema,
  metadata: metadataSchema.optional(),
});

export function buildQualificationFormSchema(customFields: CustomField[]) {
  return qualificationFormSchema.extend({
    customData: buildCustomFieldsSchema(customFields),
  });
}

export type CbiFormValues = z.infer<typeof cbiSchema>;
export type IriFormValue = z.infer<typeof iriSchema>;
export type DemographicsFormValues = z.infer<typeof demographicsSchema>;
export type BloodMarkersFormValues = z.infer<typeof bloodMarkersSchema>;
export type FormMetadata = z.infer<typeof metadataSchema>;
export type QualificationFormValues = z.infer<typeof qualificationFormSchema>;
export type QualificationFormInput = z.input<typeof qualificationFormSchema>;
export type Gender = DemographicsFormValues["gender"];
