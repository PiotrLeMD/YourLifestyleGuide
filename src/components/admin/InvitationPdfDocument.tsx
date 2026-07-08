import { PDF_FONT_FAMILY } from "@/lib/pdf/registerFonts";
import {
  Document,
  Image,
  Page,
  StyleSheet,
  Text,
  View,
} from "@react-pdf/renderer";

const styles = StyleSheet.create({
  page: {
    padding: 48,
    fontFamily: PDF_FONT_FAMILY,
    backgroundColor: "#ffffff",
    color: "#212c52",
  },
  header: {
    marginBottom: 32,
    borderBottomWidth: 2,
    borderBottomColor: "#4471f6",
    paddingBottom: 16,
  },
  brand: {
    fontSize: 11,
    color: "#4471f6",
    textTransform: "uppercase",
    letterSpacing: 2,
    marginBottom: 4,
  },
  title: {
    fontSize: 22,
    fontWeight: 700,
    color: "#212c52",
  },
  orgLogo: {
    width: 80,
    height: 40,
    objectFit: "contain",
    marginBottom: 12,
  },
  body: {
    marginBottom: 32,
    lineHeight: 1.6,
  },
  paragraph: {
    fontSize: 12,
    marginBottom: 12,
    color: "#212c52",
  },
  highlight: {
    fontSize: 13,
    fontWeight: 700,
    color: "#0045ff",
    marginVertical: 16,
  },
  linkBox: {
    backgroundColor: "#ebf1fe",
    padding: 12,
    borderRadius: 8,
    marginBottom: 24,
  },
  link: {
    fontSize: 10,
    color: "#0045ff",
    wordBreak: "break-all",
  },
  qrSection: {
    alignItems: "center",
    marginTop: 8,
  },
  qrLabel: {
    fontSize: 11,
    color: "#b4bbd0",
    marginBottom: 12,
    textTransform: "uppercase",
    letterSpacing: 1,
  },
  qrImage: {
    width: 180,
    height: 180,
  },
  footer: {
    position: "absolute",
    bottom: 40,
    left: 48,
    right: 48,
    borderTopWidth: 1,
    borderTopColor: "#efefef",
    paddingTop: 12,
    fontSize: 9,
    color: "#b4bbd0",
    textAlign: "center",
  },
});

type InvitationPdfDocumentProps = {
  organizationName: string;
  surveyUrl: string;
  qrDataUrl: string;
  logoUrl?: string | null;
};

export function InvitationPdfDocument({
  organizationName,
  surveyUrl,
  qrDataUrl,
  logoUrl,
}: InvitationPdfDocumentProps) {
  return (
    <Document>
      <Page size="A4" style={styles.page}>
        <View style={styles.header}>
          {/* eslint-disable-next-line jsx-a11y/alt-text */}
          {logoUrl ? <Image src={logoUrl} style={styles.orgLogo} /> : null}
          <Text style={styles.brand}>Metabolic AI · LongLife</Text>
          <Text style={styles.title}>Zaproszenie do badania kwalifikacyjnego</Text>
        </View>

        <View style={styles.body}>
          <Text style={styles.paragraph}>
            Dzień dobry,
          </Text>
          <Text style={styles.paragraph}>
            Zapraszamy pracowników organizacji{" "}
            <Text style={{ fontWeight: 700 }}>{organizationName}</Text> do
            udziału w badaniu kwalifikacyjnym Lifestyle Medicine. Ankieta zajmuje
            około 15 minut i pomoże ocenić Twój profil metaboliczny oraz poziom
            wypalenia zawodowego (CBI).
          </Text>
          <Text style={styles.highlight}>
            Twoje odpowiedzi są poufne i chronione zgodnie z zasadami
            pseudonimizacji danych medycznych.
          </Text>
          <Text style={styles.paragraph}>
            Aby rozpocząć, zeskanuj kod QR poniżej lub otwórz link w
            przeglądarce:
          </Text>
        </View>

        <View style={styles.linkBox}>
          <Text style={styles.link}>{surveyUrl}</Text>
        </View>

        {qrDataUrl ? (
          <View style={styles.qrSection}>
            <Text style={styles.qrLabel}>Zeskanuj, aby rozpocząć</Text>
            {/* eslint-disable-next-line jsx-a11y/alt-text */}
            <Image src={qrDataUrl} style={styles.qrImage} />
          </View>
        ) : null}

        <Text style={styles.footer}>
          © Metabolic AI · LongLife · Dokument wygenerowany automatycznie
        </Text>
      </Page>
    </Document>
  );
}
