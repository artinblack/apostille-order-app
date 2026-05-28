"use client";

import { useCallback } from "react";
import { useDropzone } from "react-dropzone";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { LANGUAGES, TRANSLATION_COST_PER_PAGE, SCAN_COST_PER_DOC, fmt } from "@/lib/pricing";
import type { DocState } from "@/types/order";

interface Props {
  doc: DocState;
  onChange: (updates: Partial<DocState>) => void;
}

export default function DocumentCard({ doc, onChange }: Props) {
  const onDrop = useCallback((acceptedFiles: File[]) => {
    const file = acceptedFiles[0];
    if (!file) return;
    onChange({
      file,
      fileName: file.name,
      fileSize: `${(file.size / 1024).toFixed(1)} KB`,
      fileType: file.type || "application/octet-stream",
    });
  }, [onChange]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    multiple: false,
    accept: {
      "application/pdf":   [".pdf"],
      "application/msword": [".doc"],
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document": [".docx"],
      "image/jpeg": [".jpg", ".jpeg"],
      "image/png":  [".png"],
    },
  });

  function handlePagesChange(pages: string) {
    const n = parseInt(pages) || 0;
    const effective = doc.hasCoverPage === "yes" ? Math.max(0, n - 1) : n;
    onChange({
      pages,
      effectivePages: String(effective),
      ...(doc.translate && { translationCost: fmt(effective * TRANSLATION_COST_PER_PAGE) }),
    });
  }

  function handleCoverPage(val: "yes" | "no") {
    const n = parseInt(doc.pages) || 0;
    const effective = val === "yes" ? Math.max(0, n - 1) : n;
    onChange({
      hasCoverPage:   val,
      effectivePages: String(effective),
      ...(doc.translate && { translationCost: fmt(effective * TRANSLATION_COST_PER_PAGE) }),
    });
  }

  function handleTranslate(on: boolean) {
    if (on) {
      const effective = parseInt(doc.effectivePages) || parseInt(doc.pages) || 0;
      onChange({ translate: true, translationCost: fmt(effective * TRANSLATION_COST_PER_PAGE) });
    } else {
      onChange({ translate: false, translationLanguage: "", translationCost: "" });
    }
  }

  return (
    <div className="rounded-xl border bg-card shadow-sm overflow-hidden">
      {/* Card header */}
      <div className="flex items-center justify-between px-5 py-3.5 border-b bg-muted/30">
        <div className="flex items-center gap-2.5">
          <span className="w-6 h-6 rounded-full bg-amber-600 text-white text-xs font-bold flex items-center justify-center">
            {doc.index}
          </span>
          <span className="font-semibold text-sm">Document {doc.index}</span>
        </div>
        {doc.file && (
          <Badge variant="secondary" className="text-green-700 bg-green-100 border-green-200 text-[11px]">
            ✓ Uploaded
          </Badge>
        )}
      </div>

      <div className="p-5 space-y-5">
        {/* Dropzone */}
        <div
          {...getRootProps()}
          className={`rounded-lg border-2 border-dashed p-6 text-center cursor-pointer transition-colors ${
            isDragActive
              ? "border-amber-400 bg-amber-50"
              : doc.file
              ? "border-green-300 bg-green-50/50"
              : "border-border hover:border-amber-300 hover:bg-muted/30"
          }`}
        >
          <input {...getInputProps()} />
          {doc.file ? (
            <div className="space-y-0.5">
              <p className="text-sm font-medium text-foreground">{doc.fileName}</p>
              <p className="text-xs text-muted-foreground">{doc.fileSize} — click to replace</p>
            </div>
          ) : (
            <div className="space-y-1.5">
              <div className="text-3xl">📄</div>
              <p className="text-sm font-medium text-foreground">
                {isDragActive ? "Drop file here" : "Drag & drop or click to upload"}
              </p>
              <p className="text-xs text-muted-foreground">PDF, DOC, DOCX, JPG, PNG</p>
            </div>
          )}
        </div>

        {/* Pages + cover page */}
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label className="text-xs font-medium">Number of Pages</Label>
            <Input
              type="number"
              min={1}
              value={doc.pages}
              onChange={e => handlePagesChange(e.target.value)}
              placeholder="e.g. 2"
              className="h-9"
            />
          </div>
          <div className="space-y-2">
            <Label className="text-xs font-medium">Has Cover Page?</Label>
            <RadioGroup
              value={doc.hasCoverPage === "not answered" ? undefined : doc.hasCoverPage}
              onValueChange={v => v && handleCoverPage(v as "yes" | "no")}
              className="flex gap-3 pt-0.5"
            >
              {(["yes", "no"] as const).map(v => (
                <div key={v} className="flex items-center gap-1.5">
                  <RadioGroupItem value={v} id={`cover-${doc.index}-${v}`} />
                  <Label htmlFor={`cover-${doc.index}-${v}`} className="text-sm font-normal cursor-pointer capitalize">
                    {v}
                  </Label>
                </div>
              ))}
            </RadioGroup>
          </div>
        </div>

        <Separator />

        {/* Add-ons */}
        <div className="space-y-4">
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Add-ons</p>

          {/* Translation */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium">Translation</p>
                <p className="text-xs text-muted-foreground">${TRANSLATION_COST_PER_PAGE} per page</p>
              </div>
              <Switch
                checked={doc.translate}
                onCheckedChange={handleTranslate}
              />
            </div>
            {doc.translate && (
              <div className="grid grid-cols-2 gap-3 pl-1">
                <div className="space-y-1.5">
                  <Label className="text-xs">Language</Label>
                  <Select
                    value={doc.translationLanguage}
                    onValueChange={v => onChange({ translationLanguage: v ?? "" })}
                  >
                    <SelectTrigger className="h-8 text-xs">
                      <SelectValue placeholder="Select…" />
                    </SelectTrigger>
                    <SelectContent>
                      {LANGUAGES.map(l => (
                        <SelectItem key={l} value={l} className="text-xs">{l}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                {doc.translationCost && (
                  <div className="flex items-end pb-1">
                    <Badge variant="secondary" className="text-blue-700 bg-blue-50">
                      {doc.translationCost}
                    </Badge>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Scanning */}
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium">Scanning / Digitization</p>
              <p className="text-xs text-muted-foreground">
                ${SCAN_COST_PER_DOC} per document
                {doc.scan && doc.scanCost && (
                  <span className="ml-2 text-purple-600 font-semibold">{doc.scanCost}</span>
                )}
              </p>
            </div>
            <Switch
              checked={doc.scan}
              onCheckedChange={on => onChange({ scan: on, scanCost: on ? fmt(SCAN_COST_PER_DOC) : "" })}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
