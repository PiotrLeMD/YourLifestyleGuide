"use client";

import { Button } from "@/components/ui/Button";
import { getSurveyUrl } from "@/services/organizationService";
import type { Organization } from "@/types/organization";
import { pdf } from "@react-pdf/renderer";
import { FileText, Loader2 } from "lucide-react";
import { useRef, useState } from "react";
import { QRCodeCanvas } from "qrcode.react";
import { InvitationPdfDocument } from "@/components/admin/InvitationPdfDocument";
import { registerPdfFonts } from "@/lib/pdf/registerFonts";

type InvitationGeneratorProps = {
  organization: Organization;
};

async function qrToDataUrl(canvas: HTMLCanvasElement): Promise<string> {
  return canvas.toDataURL("image/png");
}

export function InvitationGenerator({ organization }: InvitationGeneratorProps) {
  const [isGenerating, setIsGenerating] = useState(false);
  const qrRef = useRef<HTMLCanvasElement>(null);

  async function generatePdf() {
    setIsGenerating(true);

    try {
      registerPdfFonts();

      const surveyUrl = getSurveyUrl(organization.id);

      let qrDataUrl = "";
      if (qrRef.current) {
        qrDataUrl = await qrToDataUrl(qrRef.current);
      }

      const blob = await pdf(
        <InvitationPdfDocument
          organizationName={organization.name}
          surveyUrl={surveyUrl}
          qrDataUrl={qrDataUrl}
          logoUrl={organization.logo_url}
        />,
      ).toBlob();

      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `zaproszenie-${organization.name.replace(/\s+/g, "-").toLowerCase()}.pdf`;
      link.click();
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error("PDF generation failed:", error);
      alert("Nie udało się wygenerować PDF. Spróbuj ponownie.");
    } finally {
      setIsGenerating(false);
    }
  }

  return (
    <>
      <div className="sr-only" aria-hidden>
        <QRCodeCanvas
          ref={qrRef}
          value={getSurveyUrl(organization.id)}
          size={256}
          level="H"
          includeMargin
        />
      </div>
      <Button
        type="button"
        variant="outline"
        className="h-8 px-2.5 text-xs"
        onClick={() => void generatePdf()}
        disabled={isGenerating}
      >
        {isGenerating ? (
          <Loader2 className="mr-1 h-3.5 w-3.5 animate-spin" />
        ) : (
          <FileText className="mr-1 h-3.5 w-3.5" />
        )}
        Zaproszenie
      </Button>
    </>
  );
}
