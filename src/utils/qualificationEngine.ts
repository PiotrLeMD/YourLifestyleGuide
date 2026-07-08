import type {
  BloodMarkersFormValues,
  CbiFormValues,
  DemographicsFormValues,
  FormMetadata,
  Gender,
  IriFormValue,
} from "./schema";

export const IRI_QUESTION_TEXT =
  "Abyśmy wiedzieli, że dokładnie czytasz formularz, wybierz w tym miejscu odpowiedź 'Czasami'.";

export const IRI_EXPECTED_ANSWER = 50;

const CBI_SCORING_ORDER: (keyof CbiFormValues)[] = [
  "q1", "q2", "q3", "q4", "q5", "q6", "q7",
  "q8", "q9", "q10", "q11", "q12", "q13",
];

export const SET_A_OPTIONS = [
  { label: "Zawsze", value: 100 as const },
  { label: "Często", value: 75 as const },
  { label: "Czasami", value: 50 as const },
  { label: "Rzadko", value: 25 as const },
  { label: "Nigdy / Prawie nigdy", value: 0 as const },
];

export const SET_B_OPTIONS = [
  { label: "W bardzo wysokim stopniu", value: 100 as const },
  { label: "W wysokim stopniu", value: 75 as const },
  { label: "W pewnym stopniu", value: 50 as const },
  { label: "W niskim stopniu", value: 25 as const },
  { label: "W bardzo niskim stopniu", value: 0 as const },
];

export type CbiQuestion = {
  id: keyof CbiFormValues;
  text: string;
  options: typeof SET_A_OPTIONS | typeof SET_B_OPTIONS;
  reversed?: boolean;
};

export type CbiFormItem =
  | ({ kind: "cbi" } & CbiQuestion)
  | { kind: "iri"; text: string; options: typeof SET_A_OPTIONS };

export const CBI_QUESTIONS: CbiQuestion[] = [
  { id: "q1", text: "Jak często czujesz się zmęczony/a?", options: SET_A_OPTIONS },
  { id: "q2", text: "Jak często jesteś wyczerpany/a fizycznie?", options: SET_A_OPTIONS },
  { id: "q3", text: "Jak często jesteś wyczerpany/a emocjonalnie?", options: SET_A_OPTIONS },
  { id: "q4", text: 'Jak często myślisz: "Nie dam już rady"?', options: SET_A_OPTIONS },
  { id: "q5", text: "Jak często czujesz się wyeksploatowany/a?", options: SET_A_OPTIONS },
  { id: "q6", text: "Jak często czujesz się słaby/a i podatny/a na choroby?", options: SET_A_OPTIONS },
  { id: "q7", text: "Czy na koniec dnia pracy czujesz się wyeksploatowany/a?", options: SET_B_OPTIONS },
  { id: "q8", text: "Czy jesteś wyczerpany/a rano na samą myśl o kolejnym dniu w pracy?", options: SET_B_OPTIONS },
  { id: "q9", text: "Czy czujesz, że każda godzina pracy jest dla Ciebie męcząca?", options: SET_B_OPTIONS },
  {
    id: "q10",
    text: "Czy masz wystarczająco dużo energii dla rodziny i przyjaciół w czasie wolnym?",
    options: SET_A_OPTIONS,
    reversed: true,
  },
  { id: "q11", text: "Czy Twoja praca wyczerpuje Cię emocjonalnie?", options: SET_A_OPTIONS },
  { id: "q12", text: "Czy Twoja praca Cię frustruje?", options: SET_A_OPTIONS },
  { id: "q13", text: "Czy czujesz się wypalony/a z powodu swojej pracy?", options: SET_A_OPTIONS },
];

/** Kolejność wyświetlania: q1–q7, IRI (poz. 8), q8–q13 — IRI wygląda identycznie jak pozostałe pytania */
export function getCbiFormItems(): CbiFormItem[] {
  const items: CbiFormItem[] = [];

  CBI_QUESTIONS.forEach((question, index) => {
    items.push({ kind: "cbi", ...question });
    if (index === 6) {
      items.push({
        kind: "iri",
        text: IRI_QUESTION_TEXT,
        options: SET_A_OPTIONS,
      });
    }
  });

  return items;
}

const PERSONAL_BURNOUT_IDS: (keyof CbiFormValues)[] = ["q1", "q2", "q3", "q4", "q5", "q6"];
const WORK_BURNOUT_IDS: (keyof CbiFormValues)[] = ["q7", "q8", "q9", "q10", "q11", "q12", "q13"];

/** Uproszczone dolne granice norm DHEA-S (µg/dL) wg dekady życia — literatura endokrynologiczna */
const DHEA_S_LOWER_LIMITS: Record<Gender, Record<string, number>> = {
  female: { "20s": 65, "30s": 45, "40s": 35, "50s": 25, "60s": 20, "70plus": 15 },
  male: { "20s": 280, "30s": 220, "40s": 180, "50s": 130, "60s": 90, "70plus": 60 },
};

function getAgeDecade(age: number): string {
  if (age < 30) return "20s";
  if (age < 40) return "30s";
  if (age < 50) return "40s";
  if (age < 60) return "50s";
  if (age < 70) return "60s";
  return "70plus";
}

function getQuestionScore(questionId: keyof CbiFormValues, rawValue: number): number {
  const question = CBI_QUESTIONS.find((item) => item.id === questionId);
  if (question?.reversed) return 100 - rawValue;
  return rawValue;
}

function average(values: number[]): number {
  if (values.length === 0) return 0;
  return values.reduce((acc, value) => acc + value, 0) / values.length;
}

export type CbiScores = {
  personalBurnout: number;
  workBurnout: number;
  total: number;
  questionScores: Record<keyof CbiFormValues, number>;
};

export function calculateCbiScores(cbi: CbiFormValues): CbiScores {
  const questionScores = Object.fromEntries(
    Object.entries(cbi).map(([key, value]) => [
      key,
      getQuestionScore(key as keyof CbiFormValues, value),
    ]),
  ) as Record<keyof CbiFormValues, number>;

  return {
    personalBurnout: average(PERSONAL_BURNOUT_IDS.map((id) => questionScores[id])),
    workBurnout: average(WORK_BURNOUT_IDS.map((id) => questionScores[id])),
    total: average(Object.values(questionScores)),
    questionScores,
  };
}

export function getCbiClinicalComment(total: number): string {
  if (total >= 100) {
    return "Ciężkie wypalenie. Konieczna jest natychmiastowa konsultacja lekarska i wsparcie.";
  }
  if (total >= 75) {
    return "Wysokie wypalenie. Zalecana jest pilna interwencja w zakresie medycyny stylu życia.";
  }
  if (total >= 50) {
    return "Umiarkowane wypalenie. Wskazane są działania prewencyjne i optymalizacja stylu życia.";
  }
  return "Brak lub niskie wypalenie. Twój poziom stresu wydaje się być dobrze zarządzany.";
}

export type BloodMetrics = {
  tgHdlRatio: number;
};

export function calculateBloodMetrics(bloodMarkers: BloodMarkersFormValues): BloodMetrics {
  return {
    tgHdlRatio: bloodMarkers.triglycerides / bloodMarkers.hdlCholesterol,
  };
}

export function getDheaSLowerLimit(age: number, gender: Gender): number {
  const decade = getAgeDecade(age);
  return DHEA_S_LOWER_LIMITS[gender][decade];
}

export function isDheaSDeficient(
  dheaS: number,
  age: number,
  gender: Gender,
): boolean {
  return dheaS < getDheaSLowerLimit(age, gender);
}

export function getHemoglobinThreshold(gender: Gender): number {
  return gender === "female" ? 12.0 : 13.5;
}

export function isAnemic(hemoglobin: number, gender: Gender): boolean {
  return hemoglobin < getHemoglobinThreshold(gender);
}

export function isTshAbnormal(tsh: number): boolean {
  return tsh > 4.0 || tsh < 0.4;
}

export type QualificationCriterion =
  | "cbi_total"
  | "hba1c"
  | "tg_hdl_ratio"
  | "hemoglobin"
  | "tsh"
  | "dhea_s";

export type QualificationResult = {
  qualified: boolean;
  metCriteria: QualificationCriterion[];
  cbiScores: CbiScores;
  cbiClinicalComment: string;
  bloodMetrics: BloodMetrics;
  dheaSLowerLimit: number;
  dataQualityFlags: DataQualityFlag[];
};

export type DataQualityFlagId = "SPEEDING" | "FAILED_IRI" | "STRAIGHTLINING";

export type DataQualityFlag = {
  id: DataQualityFlagId;
  message: string;
};

const MIN_CBI_TIME_MS = 25_000;
const MAX_LONG_STRING_THRESHOLD = 7;

function coerceAnswer(value: number | string): number {
  return typeof value === "number" ? value : Number(value);
}

function hasMaxLongString(answers: number[], threshold: number): boolean {
  if (answers.length < threshold) return false;

  let streak = 1;
  for (let index = 1; index < answers.length; index += 1) {
    if (answers[index] === answers[index - 1]) {
      streak += 1;
      if (streak >= threshold) return true;
    } else {
      streak = 1;
    }
  }

  return false;
}

export function buildRawAnswersArray(
  cbi: CbiFormValues,
  iri: IriFormValue,
): number[] {
  const beforeIri = CBI_SCORING_ORDER.slice(0, 7).map((id) => coerceAnswer(cbi[id]));
  const afterIri = CBI_SCORING_ORDER.slice(7).map((id) => coerceAnswer(cbi[id]));
  return [...beforeIri, coerceAnswer(iri), ...afterIri];
}

export function evaluateDataQuality(
  metadata: FormMetadata,
  iriAnswer: IriFormValue,
): DataQualityFlag[] {
  const flags: DataQualityFlag[] = [];

  if (metadata.totalCbiTimeMs < MIN_CBI_TIME_MS) {
    flags.push({
      id: "SPEEDING",
      message: "Zbyt krótki czas odpowiedzi. Możliwe niedbałe wypełnianie.",
    });
  }

  if (coerceAnswer(iriAnswer) !== IRI_EXPECTED_ANSWER) {
    flags.push({
      id: "FAILED_IRI",
      message: "Błędna odpowiedź na pytanie instruktażowe (brak uwagi na treść).",
    });
  }

  if (hasMaxLongString(metadata.rawAnswersArray, MAX_LONG_STRING_THRESHOLD)) {
    flags.push({
      id: "STRAIGHTLINING",
      message:
        "Wykryto nienaturalnie długi ciąg identycznych odpowiedzi (mechaniczne przeklikiwanie).",
    });
  }

  return flags;
}

export function evaluateQualification(
  demographics: DemographicsFormValues,
  cbi: CbiFormValues,
  bloodMarkers: BloodMarkersFormValues,
  iri: IriFormValue,
  metadata?: FormMetadata,
): QualificationResult {
  const cbiScores = calculateCbiScores(cbi);
  const bloodMetrics = calculateBloodMetrics(bloodMarkers);
  const dheaSLowerLimit = getDheaSLowerLimit(demographics.age, demographics.gender);

  const metCriteria: QualificationCriterion[] = [];

  if (cbiScores.total >= 50) metCriteria.push("cbi_total");
  if (bloodMarkers.hba1c >= 5.7) metCriteria.push("hba1c");
  if (bloodMetrics.tgHdlRatio > 2.0) metCriteria.push("tg_hdl_ratio");
  if (isAnemic(bloodMarkers.hemoglobin, demographics.gender)) metCriteria.push("hemoglobin");
  if (isTshAbnormal(bloodMarkers.tsh)) metCriteria.push("tsh");
  if (isDheaSDeficient(bloodMarkers.dheaS, demographics.age, demographics.gender)) {
    metCriteria.push("dhea_s");
  }

  const dataQualityFlags = metadata
    ? evaluateDataQuality(metadata, iri)
    : [];

  return {
    qualified: metCriteria.length > 0,
    metCriteria,
    cbiScores,
    cbiClinicalComment: getCbiClinicalComment(cbiScores.total),
    bloodMetrics,
    dheaSLowerLimit,
    dataQualityFlags,
  };
}

export const CRITERION_LABELS: Record<QualificationCriterion, string> = {
  cbi_total: "Wynik CBI (średnia całkowita) ≥ 50",
  hba1c: "HbA1c ≥ 5,7% (stan przedcukrzycowy/cukrzyca)",
  tg_hdl_ratio: "Stosunek TG/HDL > 2,0 (insulinooporność)",
  hemoglobin: "Hemoglobina poniżej normy (anemia)",
  tsh: "TSH poza zakresem 0,4–4,0 µIU/mL",
  dhea_s: "DHEA-S poniżej dolnej granicy normy wiekowej",
};

export type FlaggedBiomarker = {
  key: string;
  label: string;
  value: string;
  reason: string;
};

export function getFlaggedBiomarkers(
  demographics: DemographicsFormValues,
  bloodMarkers: BloodMarkersFormValues,
  bloodMetrics: BloodMetrics,
  dheaSLowerLimit: number,
): FlaggedBiomarker[] {
  const flags: FlaggedBiomarker[] = [];

  if (bloodMarkers.hba1c >= 5.7) {
    flags.push({
      key: "hba1c",
      label: "HbA1c",
      value: `${bloodMarkers.hba1c.toFixed(1).replace(".", ",")}%`,
      reason: "≥ 5,7% — wskazanie na stan przedcukrzycowy/cukrzycę",
    });
  }

  if (bloodMetrics.tgHdlRatio > 2.0) {
    flags.push({
      key: "tgHdlRatio",
      label: "Stosunek TG/HDL",
      value: bloodMetrics.tgHdlRatio.toFixed(2).replace(".", ","),
      reason: "> 2,0 — silny marker insulinooporności",
    });
  }

  const hbThreshold = getHemoglobinThreshold(demographics.gender);
  if (isAnemic(bloodMarkers.hemoglobin, demographics.gender)) {
    flags.push({
      key: "hemoglobin",
      label: "Hemoglobina (Hb)",
      value: `${bloodMarkers.hemoglobin.toFixed(1).replace(".", ",")} g/dL`,
      reason: `< ${hbThreshold} g/dL — wskazanie na anemię jako powód zmęczenia`,
    });
  }

  if (isTshAbnormal(bloodMarkers.tsh)) {
    flags.push({
      key: "tsh",
      label: "TSH",
      value: `${bloodMarkers.tsh.toFixed(2).replace(".", ",")} µIU/mL`,
      reason: "Poza zakresem 0,4–4,0 µIU/mL — zaburzenie czynności tarczycy",
    });
  }

  if (isDheaSDeficient(bloodMarkers.dheaS, demographics.age, demographics.gender)) {
    flags.push({
      key: "dheaS",
      label: "DHEA-S",
      value: `${bloodMarkers.dheaS.toFixed(1).replace(".", ",")} µg/dL`,
      reason: `< ${dheaSLowerLimit} µg/dL — możliwe wyczerpanie nadnerczy / przewlekły stres`,
    });
  }

  return flags;
}
