"use client";

import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Label } from "@/components/ui/Label";
import type { CustomField, CustomFieldType } from "@/types/organization";
import { Plus, Trash2 } from "lucide-react";

type CustomFieldsEditorProps = {
  fields: CustomField[];
  onChange: (fields: CustomField[]) => void;
};

const FIELD_TYPES: { value: CustomFieldType; label: string }[] = [
  { value: "text", label: "Tekst" },
  { value: "number", label: "Liczba" },
];

export function CustomFieldsEditor({ fields, onChange }: CustomFieldsEditorProps) {
  function addField() {
    onChange([...fields, { name: "", type: "text" }]);
  }

  function updateField(index: number, patch: Partial<CustomField>) {
    onChange(fields.map((field, i) => (i === index ? { ...field, ...patch } : field)));
  }

  function removeField(index: number) {
    onChange(fields.filter((_, i) => i !== index));
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <Label>Pola dodatkowe (demografia)</Label>
        <Button type="button" variant="outline" onClick={addField} className="h-8 px-3 text-xs">
          <Plus className="mr-1 h-3.5 w-3.5" />
          Dodaj pole
        </Button>
      </div>

      {fields.length === 0 ? (
        <p className="rounded-lg border border-dashed border-ll-muted/30 bg-ll-gray/50 px-3 py-4 text-sm text-ll-muted">
          Brak niestandardowych pól. Kliknij „Dodaj pole”, aby dodać np. Dział lub Staż pracy.
        </p>
      ) : (
        <div className="space-y-2">
          {fields.map((field, index) => (
            <div
              key={index}
              className="flex flex-col gap-2 rounded-lg border border-ll-gray-light bg-ll-white p-3 sm:flex-row sm:items-end"
            >
              <div className="flex-1 space-y-1">
                <Label className="text-xs">Nazwa pola</Label>
                <Input
                  value={field.name}
                  onChange={(e) => updateField(index, { name: e.target.value })}
                  placeholder="np. Dział"
                />
              </div>
              <div className="w-full space-y-1 sm:w-36">
                <Label className="text-xs">Typ</Label>
                <select
                  value={field.type}
                  onChange={(e) =>
                    updateField(index, { type: e.target.value as CustomFieldType })
                  }
                  className="h-10 w-full rounded-xl border border-ll-muted/30 bg-ll-white px-3 text-sm text-ll-navy focus:border-ll-blue focus:outline-none focus:ring-2 focus:ring-ll-blue/20"
                >
                  {FIELD_TYPES.map((type) => (
                    <option key={type.value} value={type.value}>
                      {type.label}
                    </option>
                  ))}
                </select>
              </div>
              <Button
                type="button"
                variant="outline"
                onClick={() => removeField(index)}
                className="h-10 w-10 shrink-0 px-0 text-ll-red hover:border-ll-red/30 hover:bg-ll-red/5"
                aria-label="Usuń pole"
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
