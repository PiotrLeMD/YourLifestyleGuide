import { Font } from "@react-pdf/renderer";

let isRegistered = false;

function fontUrl(filename: string): string {
  const base =
    typeof window !== "undefined"
      ? window.location.origin
      : process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
  return `${base}/fonts/${filename}`;
}

/** Rejestruje czcionkę z pełnym wsparciem polskich znaków (ą, ć, ę, ł, ń, ó, ś, ź, ż). */
export function registerPdfFonts(): void {
  if (isRegistered) return;

  Font.register({
    family: "NotoSans",
    fonts: [
      {
        src: fontUrl("NotoSans-Regular.ttf"),
        fontWeight: 400,
      },
      {
        src: fontUrl("NotoSans-Bold.ttf"),
        fontWeight: 700,
      },
    ],
  });

  isRegistered = true;
}

export const PDF_FONT_FAMILY = "NotoSans";
