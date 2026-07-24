import type { BloodMarkersFormValues, DemographicsFormValues, Gender } from "@/utils/schema";

type BloodMetrics = { tgHdlRatio: number };

/** Standardowe zakresy referencyjne (orientacyjne — laboratoria mogą różnić się lokalnie). */
export const LAB_NORMS = {
  mcv: { min: 80, max: 100, unit: "fL" },
  tsh: { min: 0.4, max: 4.0, unit: "µIU/mL" },
  ft3: { min: 2.0, max: 4.4, unit: "pg/mL" },
  ft4: { min: 0.8, max: 1.8, unit: "ng/dL" },
} as const;

function hemoglobinThreshold(gender: Gender): number {
  return gender === "female" ? 12.0 : 13.5;
}

function isHbLow(hemoglobin: number, gender: Gender): boolean {
  return hemoglobin < hemoglobinThreshold(gender);
}

const DHEA_S_LOWER_LIMITS: Record<Gender, Record<string, number>> = {
  female: { "20s": 65, "30s": 45, "40s": 35, "50s": 25, "60s": 20, "70plus": 15 },
  male: { "20s": 280, "30s": 220, "40s": 180, "50s": 130, "60s": 90, "70plus": 60 },
};

function dheaSLowerLimit(age: number, gender: Gender): number {
  const decade =
    age < 30 ? "20s" : age < 40 ? "30s" : age < 50 ? "40s" : age < 60 ? "50s" : age < 70 ? "60s" : "70plus";
  return DHEA_S_LOWER_LIMITS[gender][decade];
}

export const MEDICAL_DISCLAIMER =
  "Pamiętaj, przedstawione sugestie nie stanowią diagnozy, a jedynie komentarz do udostępnionych przez Ciebie pojedynczych parametrów — w celu oceny medycznej i ustalenia dalszego postępowania konieczna jest konsultacja lekarska.";

export const BIOMARKER_INFO: Record<string, { title: string; description: string }> = {
  hemoglobin: {
    title: "Hemoglobina (Hb)",
    description:
      "Białko w krwinkach czerwonych odpowiedzialne za przenoszenie tlenu do komórek ciała. Jej poziom sprawdza się, aby wykryć anemię (niedokrwistość), która jest częstą przyczyną przewlekłego zmęczenia, osłabienia i braku energii.",
  },
  mcv: {
    title: "MCV (średnia objętość krwinki)",
    description:
      "Parametr morfologii krwi opisujący średnią objętość krwinki czerwonej. Pomaga ukierunkować dalszą diagnostykę niedokrwistości (np. niedobór żelaza vs. witaminy B12 / kwasu foliowego).",
  },
  totalCholesterol: {
    title: "Cholesterol całkowity (TC)",
    description:
      "Ogólna ilość cholesterolu we krwi. To podstawowe badanie pomagające wstępnie ocenić ryzyko rozwoju chorób sercowo-naczyniowych i zaburzeń gospodarki lipidowej.",
  },
  ldlCholesterol: {
    title: 'Cholesterol LDL (tzw. „zły" cholesterol)',
    description:
      "Frakcja cholesterolu, która w nadmiarze może odkładać się w ścianach naczyń krwionośnych, prowadząc do miażdżycy. Badanie to jest kluczowe w ocenie ryzyka zawału serca lub udaru mózgu.",
  },
  hdlCholesterol: {
    title: 'Cholesterol HDL (tzw. „dobry" cholesterol)',
    description:
      "Frakcja cholesterolu pełniąca funkcję ochronną – „wymiata\" nadmiar cholesterolu z naczyń krwionośnych do wątroby. Wyższy poziom HDL obniża ryzyko chorób serca.",
  },
  triglycerides: {
    title: "Trójglicerydy (TG)",
    description:
      "Rodzaj tłuszczu we krwi, który organizm magazynuje jako zapas energii. Ich wysoki poziom często wynika z diety bogatej w cukry proste i przetworzone węglowodany. Podwyższone trójglicerydy to silny sygnał ryzyka insulinooporności i chorób serca.",
  },
  tgHdlRatio: {
    title: "Stosunek TG/HDL",
    description:
      "Wskaźnik obliczany z trójglicerydów i cholesterolu HDL. W praktyce klinicznej i badaniach naukowych podwyższony stosunek może wiązać się z ryzykiem zespołu metabolicznego oraz zjawiskiem insulinooporności.",
  },
  hba1c: {
    title: "HbA1c (Hemoglobina glikowana)",
    description:
      "Badanie to działa jak „pamięć cukrowa\" organizmu – pokazuje średnie stężenie glukozy we krwi z ostatnich 2–3 miesięcy. Jest to najważniejsze badanie w diagnostyce stanów przedcukrzycowych i cukrzycy, niezależne od tego, co zjadłeś dzień wcześniej.",
  },
  dheaS: {
    title: "DHEA-S",
    description:
      "Hormon produkowany głównie przez nadnercza. W medycynie stylu życia jego poziom sprawdza się, aby ocenić reakcję organizmu na przewlekły stres i zdiagnozować ewentualne wyczerpanie nadnerczy.",
  },
  tsh: {
    title: "TSH",
    description:
      "Hormon przysadki mózgowej, który działa jak „kierownik\" tarczycy. To najważniejsze badanie przesiewowe pozwalające wykryć, czy tarczyca pracuje prawidłowo, czy też mamy do czynienia z jej niedoczynnością lub nadczynnością.",
  },
  ft3: {
    title: "fT3 (wolna trijodotyronina)",
    description:
      "Hormon produkowany bezpośrednio przez gruczoł tarczowy. Ma ogromny wpływ na tempo metabolizmu, wagę ciała, poziom energii, koncentrację i samopoczucie. Bada się go, aby dokładniej ocenić funkcję tarczycy, gdy wynik TSH jest nieprawidłowy.",
  },
  ft4: {
    title: "fT4 (wolna tyroksyna)",
    description:
      "Hormon produkowany bezpośrednio przez gruczoł tarczowy. Ma ogromny wpływ na tempo metabolizmu, wagę ciała, poziom energii, koncentrację i samopoczucie. Bada się go, aby dokładniej ocenić funkcję tarczycy, gdy wynik TSH jest nieprawidłowy.",
  },
};

export type ClinicalComment = {
  severity: "info" | "attention" | "urgent";
  text: string;
};

export function getCbiClinicalComment(total: number): string {
  if (total >= 100) {
    return "Uzyskany wynik sugeruje wysokie ryzyko istnienia ciężkiego wypalenia. Wskazana jest profesjonalna opieka w zakresie medycyny stylu życia oraz rozważenie skorzystania z profesjonalnej pomocy psychologicznej.";
  }
  if (total >= 75) {
    return "Uzyskany wynik sugeruje wysokie ryzyko istnienia wypalenia. Wskazana jest profesjonalna opieka w zakresie medycyny stylu życia oraz rozważenie skorzystania z profesjonalnej pomocy psychologicznej.";
  }
  if (total >= 50) {
    return "Uzyskany wynik sugeruje średnie ryzyko istnienia wypalenia. Wskazana jest profesjonalna opieka w zakresie medycyny stylu życia oraz rozważenie skorzystania z profesjonalnej pomocy psychologicznej.";
  }
  return "Uzyskany wynik sugeruje niskie ryzyko istnienia wypalenia. Warto nadal dbać o regenerację, sen i równowagę między pracą a odpoczynkiem. W razie pojawienia się objawów przeciążenia warto skonsultować się ze specjalistą medycyny stylu życia.";
}

export function getMorphologyComments(
  hemoglobin: number,
  mcv: number,
  gender: Gender,
): ClinicalComment[] {
  const comments: ClinicalComment[] = [];
  const hbLow = isHbLow(hemoglobin, gender);

  if (hbLow) {
    comments.push({
      severity: "attention",
      text: "Obniżony poziom hemoglobiny może być związany z niedokrwistością.",
    });

    if (mcv < LAB_NORMS.mcv.min) {
      comments.push({
        severity: "attention",
        text: "Obniżona objętość krwinki (MCV) może sugerować zbyt niski poziom żelaza — wskazane jest uzupełnienie diagnostyki o poziom ferrytyny i żelaza wolnego we krwi.",
      });
    } else if (mcv > LAB_NORMS.mcv.max) {
      comments.push({
        severity: "attention",
        text: "Objętość krwinki (MCV) powyżej normy może sugerować niedobór kwasu foliowego i/lub witaminy B12 — rozważ uzupełnienie diagnostyki o te parametry.",
      });
    }
  } else if (mcv < LAB_NORMS.mcv.min || mcv > LAB_NORMS.mcv.max) {
    comments.push({
      severity: "info",
      text:
        mcv < LAB_NORMS.mcv.min
          ? "MCV poniżej typowego zakresu referencyjnego. Warto omówić wynik z lekarzem w kontekście pełnej morfologii."
          : "MCV powyżej typowego zakresu referencyjnego. Warto omówić wynik z lekarzem w kontekście pełnej morfologii.",
    });
  }

  return comments;
}

export function getLipidComment(tgHdlRatio: number): ClinicalComment | null {
  if (tgHdlRatio <= 2.0) return null;
  return {
    severity: "attention",
    text: "W oparciu o podane dane zwraca uwagę podwyższony stosunek TG do HDL. W oparciu o badania naukowe i praktykę kliniczną może on świadczyć o podwyższonym ryzyku zespołu metabolicznego, cukrzycy typu 2, a także o istnieniu zjawiska insulinooporności. Wskazana jest konsultacja lekarska oraz pogłębienie diagnostyki w tym kierunku.",
  };
}

export function getHba1cComment(hba1c: number): ClinicalComment | null {
  if (hba1c >= 6.5) {
    return {
      severity: "urgent",
      text: "Podany wynik hemoglobiny glikowanej odpowiada wartościom sugerującym rozpoznanie cukrzycy — zgłoś się niezwłocznie do swojego lekarza w celu uzupełnienia diagnostyki i dalszego postępowania.",
    };
  }
  if (hba1c >= 5.7) {
    return {
      severity: "attention",
      text: "Podany wynik hemoglobiny glikowanej nasuwa podejrzenie stanu przedcukrzycowego. Zgłoś się do swojego lekarza w celu dalszej diagnostyki i oceny.",
    };
  }
  return null;
}

export function getThyroidComments(
  tsh: number,
  ft3: number,
  ft4: number,
): { comments: ClinicalComment[]; tip: string } {
  const comments: ClinicalComment[] = [];
  const tip =
    "TSH mieszczące się w normie laboratoryjnej nie zawsze odzwierciedla w pełni prawidłową funkcję tarczycy — wartość powyżej 3, a poniżej 4, przy współistnieniu objawów klinicznych świadczących o niedoczynności tarczycy, wymaga oceny lekarskiej i pogłębienia oceny medycznej.";

  const hyperMsg =
    "Przedstawiony wynik jest nieprawidłowy i może świadczyć o zaburzeniu funkcji tarczycy, ze szczególnym wskazaniem na zjawisko nadczynności tarczycy — skontaktuj się ze swoim lekarzem w celu przeprowadzenia diagnostyki.";
  const hypoMsg =
    "Przedstawiony wynik jest nieprawidłowy i może świadczyć o zaburzeniu funkcji tarczycy, ze szczególnym wskazaniem na zjawisko niedoczynności tarczycy — skontaktuj się ze swoim lekarzem w celu przeprowadzenia diagnostyki.";

  const suggestHyper =
    tsh < LAB_NORMS.tsh.min || ft3 > LAB_NORMS.ft3.max || ft4 > LAB_NORMS.ft4.max;
  const suggestHypo =
    tsh > LAB_NORMS.tsh.max || ft3 < LAB_NORMS.ft3.min || ft4 < LAB_NORMS.ft4.min;

  if (suggestHyper) {
    comments.push({ severity: "attention", text: hyperMsg });
  }
  if (suggestHypo) {
    comments.push({ severity: "attention", text: hypoMsg });
  }

  return { comments, tip };
}

export function getDheaSComment(
  dheaS: number,
  age: number,
  gender: Gender,
): ClinicalComment | null {
  if (dheaS >= dheaSLowerLimit(age, gender)) return null;
  return {
    severity: "attention",
    text: "Podany wynik znajduje się poniżej normy laboratoryjnej, co może mieć związek z zaburzeniami funkcji hormonalnej, w tym zjawiskiem wyczerpania nadnerczy lub efektem przewlekłego nadmiernego stresu — wskazany jest kontakt z lekarzem w celu ustalenia, czy istnieją wskazania do pogłębienia diagnostyki.",
  };
}

export type PatientClinicalSummary = {
  morphology: ClinicalComment[];
  lipid: ClinicalComment | null;
  hba1c: ClinicalComment | null;
  thyroid: { comments: ClinicalComment[]; tip: string };
  dheaS: ClinicalComment | null;
  disclaimer: string;
  hemoglobinThreshold: number;
  dheaSLowerLimit: number;
};

export function buildPatientClinicalSummary(
  demographics: DemographicsFormValues,
  bloodMarkers: BloodMarkersFormValues,
  bloodMetrics: BloodMetrics,
): PatientClinicalSummary {
  return {
    morphology: getMorphologyComments(
      bloodMarkers.hemoglobin,
      bloodMarkers.mcv,
      demographics.gender,
    ),
    lipid: getLipidComment(bloodMetrics.tgHdlRatio),
    hba1c: getHba1cComment(bloodMarkers.hba1c),
    thyroid: getThyroidComments(bloodMarkers.tsh, bloodMarkers.ft3, bloodMarkers.ft4),
    dheaS: getDheaSComment(bloodMarkers.dheaS, demographics.age, demographics.gender),
    disclaimer: MEDICAL_DISCLAIMER,
    hemoglobinThreshold: hemoglobinThreshold(demographics.gender),
    dheaSLowerLimit: dheaSLowerLimit(demographics.age, demographics.gender),
  };
}
