import Link from "next/link";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/Card";

export default function Home() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-ll-gray px-4">
      <Card className="max-w-lg">
        <CardHeader>
          <CardTitle>Metabolic AI</CardTitle>
          <CardDescription className="text-base leading-relaxed text-ll-navy">
            Platforma kwalifikacyjna Lifestyle Medicine w modelu B2B.
            Uczestnicy wypełniają ankietę pod unikalnym linkiem organizacji.
          </CardDescription>
          <div className="pt-4">
            <Link
              href="/admin"
              className="inline-flex items-center justify-center rounded-xl bg-ll-blue-dark px-5 py-2.5 text-sm font-medium text-ll-white shadow-sm transition-all hover:bg-ll-blue hover:shadow-md"
            >
              Panel administratora
            </Link>
          </div>
        </CardHeader>
      </Card>
    </div>
  );
}
