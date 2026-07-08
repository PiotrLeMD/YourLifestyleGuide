import { PDF_FONT_FAMILY } from "@/lib/pdf/registerFonts";
import {
  Document,
  Page,
  StyleSheet,
  Text,
  View,
} from "@react-pdf/renderer";
import type { ReportStats } from "@/utils/reportStats";

const styles = StyleSheet.create({
  page: {
    padding: 40,
    fontFamily: PDF_FONT_FAMILY,
    backgroundColor: "#ffffff",
    color: "#212c52",
  },
  header: {
    marginBottom: 24,
    borderBottomWidth: 2,
    borderBottomColor: "#4471f6",
    paddingBottom: 12,
  },
  brand: {
    fontSize: 10,
    color: "#4471f6",
    textTransform: "uppercase",
    letterSpacing: 2,
    marginBottom: 4,
  },
  title: {
    fontSize: 18,
    fontWeight: 700,
  },
  subtitle: {
    fontSize: 10,
    color: "#b4bbd0",
    marginTop: 4,
  },
  section: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: 700,
    marginBottom: 8,
    color: "#212c52",
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 4,
    borderBottomWidth: 1,
    borderBottomColor: "#efefef",
  },
  label: {
    fontSize: 10,
    color: "#212c52",
  },
  value: {
    fontSize: 10,
    fontWeight: 700,
    color: "#0045ff",
  },
  footer: {
    position: "absolute",
    bottom: 30,
    left: 40,
    right: 40,
    fontSize: 8,
    color: "#b4bbd0",
    textAlign: "center",
  },
});

type ReportPdfDocumentProps = {
  organizationName: string;
  stats: ReportStats;
  generatedAt: string;
};

export function ReportPdfDocument({
  organizationName,
  stats,
  generatedAt,
}: ReportPdfDocumentProps) {
  return (
    <Document>
      <Page size="A4" style={styles.page}>
        <View style={styles.header}>
          <Text style={styles.brand}>Metabolic AI · Raport zbiorczy</Text>
          <Text style={styles.title}>{organizationName}</Text>
          <Text style={styles.subtitle}>Wygenerowano: {generatedAt}</Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Podsumowanie</Text>
          <View style={styles.row}>
            <Text style={styles.label}>Łączna liczba ankiet</Text>
            <Text style={styles.value}>{stats.total}</Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.label}>Kwalifikacja pozytywna</Text>
            <Text style={styles.value}>
              {stats.criticalIndicators.qualified} (
              {stats.total > 0
                ? Math.round((stats.criticalIndicators.qualified / stats.total) * 100)
                : 0}
              %)
            </Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Podział demograficzny</Text>
          <View style={styles.row}>
            <Text style={styles.label}>Kobiety</Text>
            <Text style={styles.value}>{stats.gender.female}</Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.label}>Mężczyźni</Text>
            <Text style={styles.value}>{stats.gender.male}</Text>
          </View>
          {stats.gender.unknown > 0 && (
            <View style={styles.row}>
              <Text style={styles.label}>Brak danych</Text>
              <Text style={styles.value}>{stats.gender.unknown}</Text>
            </View>
          )}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Grupy wiekowe</Text>
          {stats.ageGroups.map((group) => (
            <View key={group.label} style={styles.row}>
              <Text style={styles.label}>{group.label} lat</Text>
              <Text style={styles.value}>{group.count}</Text>
            </View>
          ))}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Poziomy CBI</Text>
          {stats.cbiBands.map((band) => (
            <View key={band.band} style={styles.row}>
              <Text style={styles.label}>{band.label}</Text>
              <Text style={styles.value}>
                {band.count} ({band.percent}%)
              </Text>
            </View>
          ))}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Wskaźniki krytyczne</Text>
          <View style={styles.row}>
            <Text style={styles.label}>Stosunek TG/HDL &gt; 2,0</Text>
            <Text style={styles.value}>{stats.criticalIndicators.tgHdlHigh}</Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.label}>HbA1c ≥ 5,7%</Text>
            <Text style={styles.value}>{stats.criticalIndicators.hba1cHigh}</Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.label}>Problemy jakości danych</Text>
            <Text style={styles.value}>
              {stats.criticalIndicators.dataQualityIssues}
            </Text>
          </View>
        </View>

        <Text style={styles.footer}>
          © Metabolic AI · LongLife · Dokument poufny — wyłącznie do użytku wewnętrznego
        </Text>
      </Page>
    </Document>
  );
}
