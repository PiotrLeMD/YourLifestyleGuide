"use client";

import { CustomFieldsEditor } from "@/components/admin/CustomFieldsEditor";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Label } from "@/components/ui/Label";
import {
  createOrganization,
  uploadOrganizationLogo,
} from "@/services/organizationService";
import type { CustomField } from "@/types/organization";
import { format } from "date-fns";
import { ImagePlus, Loader2 } from "lucide-react";
import { useRef, useState } from "react";

type OrganizationFormProps = {
  onCreated: () => void;
};

export function OrganizationForm({ onCreated }: OrganizationFormProps) {
  const [name, setName] = useState("");
  const [expiresAt, setExpiresAt] = useState("");
  const [isActive, setIsActive] = useState(true);
  const [customFields, setCustomFields] = useState<CustomField[]>([]);
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [logoPreview, setLogoPreview] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  function handleLogoChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    setLogoFile(file);
    setLogoPreview(URL.createObjectURL(file));
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setError(null);

    if (!name.trim()) {
      setError("Nazwa organizacji jest wymagana.");
      return;
    }

    const validFields = customFields.filter((f) => f.name.trim());
    const duplicateNames = validFields
      .map((f) => f.name.trim().toLowerCase())
      .filter((n, i, arr) => arr.indexOf(n) !== i);
    if (duplicateNames.length > 0) {
      setError("Nazwy pól dodatkowych muszą być unikalne.");
      return;
    }

    setIsSubmitting(true);

    try {
      const { organization, error: createError } = await createOrganization({
        name: name.trim(),
        custom_fields: validFields,
        is_active: isActive,
        expires_at: expiresAt ? new Date(expiresAt).toISOString() : null,
      });

      if (createError || !organization) {
        setError(createError ?? "Nie udało się utworzyć organizacji.");
        return;
      }

      if (logoFile) {
        const { url, error: uploadError } = await uploadOrganizationLogo(
          logoFile,
          organization.id,
        );
        if (uploadError) {
          setError(`Organizacja utworzona, ale błąd uploadu logo: ${uploadError}`);
        } else if (url) {
          const { updateOrganization } = await import("@/services/organizationService");
          await updateOrganization(organization.id, { logo_url: url });
        }
      }

      setName("");
      setExpiresAt("");
      setIsActive(true);
      setCustomFields([]);
      setLogoFile(null);
      setLogoPreview(null);
      if (fileInputRef.current) fileInputRef.current.value = "";
      onCreated();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Nieoczekiwany błąd.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <Card>
      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <h2 className="text-lg font-semibold text-ll-navy">Nowa organizacja</h2>
          <p className="mt-1 text-sm text-ll-muted">
            Utwórz klienta B2B i wygeneruj unikalny link do ankiety.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="org-name">Nazwa firmy</Label>
            <Input
              id="org-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="np. Acme Sp. z o.o."
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="expires-at">Data wygaśnięcia linku</Label>
            <Input
              id="expires-at"
              type="datetime-local"
              value={expiresAt}
              onChange={(e) => setExpiresAt(e.target.value)}
            />
            {expiresAt && (
              <p className="text-xs text-ll-muted">
                Link wygaśnie: {format(new Date(expiresAt), "dd.MM.yyyy HH:mm")}
              </p>
            )}
          </div>

          <div className="flex items-center gap-3 pt-6">
            <button
              type="button"
              role="switch"
              aria-checked={isActive}
              onClick={() => setIsActive((v) => !v)}
              className={`relative h-6 w-11 rounded-full transition-colors ${
                isActive ? "bg-ll-blue" : "bg-ll-muted/40"
              }`}
            >
              <span
                className={`absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${
                  isActive ? "translate-x-5" : ""
                }`}
              />
            </button>
            <Label className="cursor-pointer" onClick={() => setIsActive((v) => !v)}>
              Link aktywny
            </Label>
          </div>
        </div>

        <div className="space-y-2">
          <Label>Logotyp organizacji</Label>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="flex h-20 w-20 items-center justify-center rounded-xl border-2 border-dashed border-ll-muted/30 bg-ll-gray/50 hover:border-ll-blue/50"
            >
              {logoPreview ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={logoPreview}
                  alt="Podgląd logo"
                  className="h-full w-full rounded-xl object-contain p-1"
                />
              ) : (
                <ImagePlus className="h-6 w-6 text-ll-muted" />
              )}
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleLogoChange}
            />
            <p className="text-sm text-ll-muted">
              PNG lub JPG, max. 2 MB. Zapis w Supabase Storage (bucket: logos).
            </p>
          </div>
        </div>

        <CustomFieldsEditor fields={customFields} onChange={setCustomFields} />

        {error && (
          <div className="rounded-lg border border-ll-red/20 bg-ll-red/5 px-3 py-2 text-sm text-ll-red">
            {error}
          </div>
        )}

        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Tworzenie...
            </>
          ) : (
            "Dodaj organizację"
          )}
        </Button>
      </form>
    </Card>
  );
}
