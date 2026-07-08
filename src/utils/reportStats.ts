import type { AssessmentRecord } from "@/types/organization";

export type CbiBand = "0-49" | "50-74" | "75-99" | "100+";

export type ReportStats = {
  total: number;
  gender: { female: number; male: number; unknown: number };
  ageGroups: { label: string; count: number }[];
  cbiBands: { band: CbiBand; label: string; count: number; percent: number }[];
  criticalIndicators: {
    tgHdlHigh: number;
    hba1cHigh: number;
    qualified: number;
    dataQualityIssues: number;
  };
};

const AGE_GROUPS = [
  { label: "18–29", min: 18, max: 29 },
  { label: "30–39", min: 30, max: 39 },
  { label: "40–49", min: 40, max: 49 },
  { label: "50–59", min: 50, max: 59 },
  { label: "60+", min: 60, max: 200 },
];

function getCbiBand(total: number): CbiBand {
  if (total >= 100) return "100+";
  if (total >= 75) return "75-99";
  if (total >= 50) return "50-74";
  return "0-49";
}

const CBI_BAND_LABELS: Record<CbiBand, string> = {
  "0-49": "Niskie (0–49)",
  "50-74": "Umiarkowane (50–74)",
  "75-99": "Wysokie (75–99)",
  "100+": "Ciężkie (100+)",
};

export function computeReportStats(assessments: AssessmentRecord[]): ReportStats {
  const total = assessments.length;

  const gender = { female: 0, male: 0, unknown: 0 };
  const ageGroupCounts = AGE_GROUPS.map((g) => ({ label: g.label, count: 0 }));
  const cbiBandCounts: Record<CbiBand, number> = {
    "0-49": 0,
    "50-74": 0,
    "75-99": 0,
    "100+": 0,
  };

  let tgHdlHigh = 0;
  let hba1cHigh = 0;
  let qualified = 0;
  let dataQualityIssues = 0;

  for (const record of assessments) {
    const patient = record.patient;
    if (patient?.gender === "female") gender.female += 1;
    else if (patient?.gender === "male") gender.male += 1;
    else gender.unknown += 1;

    const age = patient?.age;
    if (typeof age === "number") {
      const groupIndex = AGE_GROUPS.findIndex((g) => age >= g.min && age <= g.max);
      if (groupIndex >= 0) ageGroupCounts[groupIndex].count += 1;
    }

    const cbiTotal = record.cbi_total ?? 0;
    cbiBandCounts[getCbiBand(cbiTotal)] += 1;

    const tgHdl = record.blood_metrics?.tgHdlRatio ?? record.blood_metrics?.tg_hdl_ratio;
    if (typeof tgHdl === "number" && tgHdl > 2.0) tgHdlHigh += 1;

    const hba1c = record.blood_markers?.hba1c;
    if (typeof hba1c === "number" && hba1c >= 5.7) hba1cHigh += 1;

    if (record.qualification_status) qualified += 1;
    if (record.data_quality_flags && record.data_quality_flags.length > 0) {
      dataQualityIssues += 1;
    }
  }

  const cbiBands = (Object.keys(cbiBandCounts) as CbiBand[]).map((band) => ({
    band,
    label: CBI_BAND_LABELS[band],
    count: cbiBandCounts[band],
    percent: total > 0 ? Math.round((cbiBandCounts[band] / total) * 100) : 0,
  }));

  return {
    total,
    gender,
    ageGroups: ageGroupCounts,
    cbiBands,
    criticalIndicators: {
      tgHdlHigh,
      hba1cHigh,
      qualified,
      dataQualityIssues,
    },
  };
}
