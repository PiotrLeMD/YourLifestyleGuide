import { PDF_FONT_FAMILY } from "@/lib/pdf/registerFonts";
import type { ClinicalComment, PatientClinicalSummary } from "@/utils/clinicalComments";
import type { QualificationResult } from "@/utils/qualificationEngine";
import type { BloodMarkersFormValues, DemographicsFormValues } from "@/utils/schema";
import { Document, Page, StyleSheet, Text, View } from "@react-pdf/renderer";

const styles = StyleSheet.create({
  page: {
    padding: 40,
    fontFamily: PDF_FONT_FAMILY,
    backgroundColor: "#ffffff",
    color: "#212c52",
    fontSize: 10,
  },
  header: {
    marginBottom: 20,
    borderBottomWidth: 2,
    borderBottomColor: "#4471f6",
    paddingBottom: 12,
  },
  brand: {
    fontSize: 10,
    color: "#4471f6",
    textTransform: "uppercase",
    letterSpacing: 1.5,
    marginBottom: 4,
  },
  title: {
    fontSize: 16,
    fontWeight: 700,
  },
  subtitle: {
    fontSize: 9,
    color: "#b4bbd0",
    marginTop: 4,
  },
  section: {
    marginBottom: 14,
  },
  sectionTitle: {
    fontSize: 11,
    fontWeight: 700,
    marginBottom: 6,
    color: "#212c52",
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 3,
    borderBottomWidth: 1,
    borderBottomColor: "#efefef",
  },
  label: {
    fontSize: 9,
    color: "#212c52",
    maxWidth: "70%",
  },
  value: {
    fontSize: 9,
    fontWeight: 700,
    color: "#0045ff",
  },
  comment: {
    marginTop: 6,
    padding: 8,
    backgroundColor: "#ebf1fe",
    borderRadius: 4,
    fontSize: 8,
    lineHeight: 1.45,
    color: "#212c52",
  },
  commentUrgent: {
    backgroundColor: "#fff1f3",
  },
  tip: {
    marginTop: 6,
    padding: 8,
    backgroundColor: "#f5f5f5",
    borderRadius: 4,
    fontSize: 8,
    lineHeight: 1.45,
    color: "#212c52",
  },
  disclaimer: {
    marginTop: 12,
    padding: 10,
    backgroundColor: "#f5f5f5",
    borderRadius: 4,
    fontSize: 8,
    lineHeight: 1.45,
    color: "#212c52",
  },
  footer: {
    position: "absolute",
    bottom: 28,
    left: 40,
    right: 40,
    fontSize: 8,
    color: "#b4bbd0",
    textAlign: "center",
  },
});

function formatScore(value: number, decimals = 1): string {
  return value.toFixed(decimals).replace(".", ",");
}

function CommentBlock({ comment }: { comment: ClinicalComment }) {
  return (
    <Text
      style={[
        styles.comment,
        comment.severity === "urgent" ? styles.commentUrgent : {},
      ]}
    >
      {comment.text}
    </Text>
  );
}

type PatientResultsPdfDocumentProps = {
  demographics: DemographicsFormValues;
  bloodMarkers: BloodMarkersFormValues;
  qualification: QualificationResult;
  clinical: PatientClinicalSummary;
  generatedAt: string;
};

export function PatientResultsPdfDocument({
  demographics,
  bloodMarkers,
  qualification,
  clinical,
  generatedAt,
}: PatientResultsPdfDocumentProps) {
  const { cbiScores, cbiClinicalComment, bloodMetrics, qualified } = qualification;

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        <View style={styles.header}>
          <Text style={styles.brand}>Metabolic AI · LongLife</Text>
          <Text style={styles.title}>Raport podsumowujący kwalifikację</Text>
          <Text style={styles.subtitle}>
            Wygenerowano: {generatedAt} · Wiek: {demographics.age} lat · Płeć:{" "}
            {demographics.gender === "female" ? "kobieta" : "mężczyzna"}
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Status kwalifikacji</Text>
          <Text style={styles.label}>
            {qualified
              ? "Na podstawie wprowadzonych danych spełniasz wstępne kryteria udziału w programie Lifestyle Medicine."
              : "Na podstawie wprowadzonych danych nie spełniasz obecnie wstępnych kryteriów udziału w programie. Zachęcamy do profilaktyki i konsultacji lekarskiej."}
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Wynik CBI (wypalenie)</Text>
          <View style={styles.row}>
            <Text style={styles.label}>Wypalenie osobiste</Text>
            <Text style={styles.value}>{formatScore(cbiScores.personalBurnout)}</Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.label}>Wypalenie związane z pracą</Text>
            <Text style={styles.value}>{formatScore(cbiScores.workBurnout)}</Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.label}>Wynik całkowity</Text>
            <Text style={styles.value}>{formatScore(cbiScores.total)}</Text>
          </View>
          <Text style={styles.comment}>{cbiClinicalComment}</Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Morfologia</Text>
          <View style={styles.row}>
            <Text style={styles.label}>Hemoglobina (Hb)</Text>
            <Text style={styles.value}>
              {formatScore(bloodMarkers.hemoglobin, 2)} g/dL
            </Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.label}>MCV</Text>
            <Text style={styles.value}>{formatScore(bloodMarkers.mcv, 1)} fL</Text>
          </View>
          {clinical.morphology.map((c, i) => (
            <CommentBlock key={i} comment={c} />
          ))}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Lipidogram</Text>
          <View style={styles.row}>
            <Text style={styles.label}>Cholesterol całkowity</Text>
            <Text style={styles.value}>
              {formatScore(bloodMarkers.totalCholesterol, 1)} mg/dL
            </Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.label}>LDL</Text>
            <Text style={styles.value}>
              {formatScore(bloodMarkers.ldlCholesterol, 1)} mg/dL
            </Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.label}>HDL</Text>
            <Text style={styles.value}>
              {formatScore(bloodMarkers.hdlCholesterol, 1)} mg/dL
            </Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.label}>Trójglicerydy</Text>
            <Text style={styles.value}>
              {formatScore(bloodMarkers.triglycerides, 1)} mg/dL
            </Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.label}>Stosunek TG/HDL</Text>
            <Text style={styles.value}>{formatScore(bloodMetrics.tgHdlRatio, 2)}</Text>
          </View>
          {clinical.lipid ? <CommentBlock comment={clinical.lipid} /> : null}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>HbA1c</Text>
          <View style={styles.row}>
            <Text style={styles.label}>Hemoglobina glikowana</Text>
            <Text style={styles.value}>{formatScore(bloodMarkers.hba1c, 2)}%</Text>
          </View>
          {clinical.hba1c ? <CommentBlock comment={clinical.hba1c} /> : null}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Tarczyca</Text>
          <View style={styles.row}>
            <Text style={styles.label}>TSH</Text>
            <Text style={styles.value}>{formatScore(bloodMarkers.tsh, 2)} µIU/mL</Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.label}>fT3</Text>
            <Text style={styles.value}>{formatScore(bloodMarkers.ft3, 2)} pg/mL</Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.label}>fT4</Text>
            <Text style={styles.value}>{formatScore(bloodMarkers.ft4, 2)} ng/dL</Text>
          </View>
          {clinical.thyroid.comments.map((c, i) => (
            <CommentBlock key={i} comment={c} />
          ))}
          <Text style={styles.tip}>Czy wiesz, że? {clinical.thyroid.tip}</Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>DHEA-S</Text>
          <View style={styles.row}>
            <Text style={styles.label}>DHEA-S</Text>
            <Text style={styles.value}>
              {formatScore(bloodMarkers.dheaS, 1)} µg/dL (dolna granica:{" "}
              {clinical.dheaSLowerLimit})
            </Text>
          </View>
          {clinical.dheaS ? <CommentBlock comment={clinical.dheaS} /> : null}
        </View>

        <Text style={styles.disclaimer}>{clinical.disclaimer}</Text>

        <Text style={styles.footer}>
          © Metabolic AI · LongLife · Dokument informacyjny — nie zastępuje konsultacji
          lekarskiej
        </Text>
      </Page>
    </Document>
  );
}
