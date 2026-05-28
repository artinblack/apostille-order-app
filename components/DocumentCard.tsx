"use client";

import { useCallback } from "react";
import { useDropzone } from "react-dropzone";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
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
      "application/pdf": [".pdf"],
      "application/msword": [".doc"],
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document": [".docx"],
      "image/jpeg": [".jpg", ".jpeg"],
      "image/png": [".png"],
    },
  });

  function handlePagesChange(pages: string) {
    const n = parseInt(pages) || 0;
    const hasCover = doc.hasCoverPage === "yes";
    const effective = hasCover ? Math.max(0, n - 1) : n;
    let translationCost = doc.translationCost;
    if (doc.translate) {
      translationCost = fmt(effective * TRANSLATION_COST_PER_PAGE);
    }
    onChange({
      pages: pages,
      effectivePages: String(effective),
      translationCost,
    });
  }

  function handleCoverPage(val: "yes" | "no") {
    const n = parseInt(doc.pages) || 0;
    const effective = val === "yes" ? Math.max(0, n - 1) : n;
    let translationCost = doc.translationCost;
    if (doc.translate) {
      translationCost = fmt(effective * TRANSLATION_COST_PER_PAGE);
    }
    onChange({ hasCoverPage: val, effectivePages: String(effective), translationCost });
  }

  function handleTranslate(on: boolean) {
    if (on) {
      const effective = parseInt(doc.effectivePages) || parseInt(doc.pages) || 0;
      onChange({
        translate: true,
        translationCost: fmt(effective * TRANSLATION_COST_PER_PAGE),
      });
    } else {
      onChange({ translate: false, translationLanguage: "", translationCost: "" });
    }
  }

  function handleScan(on: boolean) {
    onChange({
      scan: on,
      scanCost: on ? fmt(SCAN_COST_PER_DOC) : "",
    });
  }

  return (
    <div className="border border-slate-200 rounded-xl p-5 bg-white space-y-4">
      <div className="flex items-center gap-2">
        <span className="w-7 h-7 rounded-full bg-amber-100 text-amber-700 text-sm font-bold flex items-center justify-center">
          {doc.index}
        </span>
        <span className="font-semibold text-slate-800">Document {doc.index}</span>
        {doc.file && (
          <span className="ml-auto text-xs text-green-600 font-medium bg-green-50 px-2 py-0.5 rounded-full">
            ✓ {doc.fileName}
          </span>
        )}
      </div>

      {/* File dropzone */}
      <div
        {...getRootProps()}
        className={`border-2 border-dashed rounded-lg p-6 text-center cursor-pointer transition-colors ${
          isDragActive
            ? "border-amber-400 bg-amber-50"
            : doc.file
            ? "border-green-300 bg-green-50"
            : "border-slate-200 hover:border-amber-300 hover:bg-slate-50"
        }`}
      >
        <input {...getInputProps()} />
        {doc.file ? (
          <div className="text-sm text-green-700">
            <div className="font-medium">{doc.fileName}</div>
            <div className="text-xs text-slate-400 mt-0.5">{doc.fileSize} — click to replace</div>
          </div>
        ) : (
          <div className="text-sm text-slate-500">
            <div className="text-2xl mb-1">📄</div>
            {isDragActive ? "Drop it here…" : "Drag & drop or click to upload"}
            <div className="text-xs mt-1">PDF, DOC, DOCX, JPG, PNG</div>
          </div>
        )}
      </div>

      {/* Pages + cover page */}
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1">
          <Label className="text-xs">Number of Pages</Label>
          <Input
            type="number"
            min={1}
            value={doc.pages}
            onChange={e => handlePagesChange(e.target.value)}
            placeholder="e.g. 2"
            className="h-9 text-sm"
          />
        </div>
        <div className="space-y-1">
          <Label className="text-xs">Has Cover Page?</Label>
          <div className="flex gap-2 pt-1">
            {(["yes", "no"] as const).map(v => (
              <button
                key={v}
                onClick={() => handleCoverPage(v)}
                className={`flex-1 h-9 rounded-md text-sm font-medium border transition-colors ${
                  doc.hasCoverPage === v
                    ? "border-amber-500 bg-amber-50 text-amber-700"
                    : "border-slate-200 text-slate-600 hover:border-amber-300"
                }`}
              >
                {v === "yes" ? "Yes" : "No"}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Add-ons */}
      <div className="space-y-3">
        {/* Translation */}
        <div className={`rounded-lg border p-3 space-y-2 transition-colors ${doc.translate ? "border-blue-200 bg-blue-50" : "border-slate-100"}`}>
          <div className="flex items-center justify-between">
            <div>
              <span className="text-sm font-medium text-slate-800">Translation</span>
              <span className="text-xs text-slate-500 ml-2">${TRANSLATION_COST_PER_PAGE}/page</span>
            </div>
            <button
              onClick={() => handleTranslate(!doc.translate)}
              className={`w-10 h-5 rounded-full transition-colors relative ${doc.translate ? "bg-blue-500" : "bg-slate-200"}`}
            >
              <span className={`absolute top-0.5 w-4 h-4 rounded-full bg-white shadow transition-transform ${doc.translate ? "translate-x-5" : "translate-x-0.5"}`} />
            </button>
          </div>
          {doc.translate && (
            <div className="space-y-1">
              <select
                value={doc.translationLanguage}
                onChange={e => onChange({ translationLanguage: e.target.value })}
                className="w-full h-8 rounded-md border border-input bg-background px-2 text-xs focus:outline-none focus:ring-1 focus:ring-ring"
              >
                <option value="">Select language…</option>
                {LANGUAGES.map(l => <option key={l} value={l}>{l}</option>)}
              </select>
              {doc.translationCost && (
                <p className="text-xs text-blue-600 font-medium">Cost: {doc.translationCost}</p>
              )}
            </div>
          )}
        </div>

        {/* Scanning */}
        <div className={`rounded-lg border p-3 transition-colors ${doc.scan ? "border-purple-200 bg-purple-50" : "border-slate-100"}`}>
          <div className="flex items-center justify-between">
            <div>
              <span className="text-sm font-medium text-slate-800">Scanning / Digitization</span>
              <span className="text-xs text-slate-500 ml-2">${SCAN_COST_PER_DOC}/doc</span>
            </div>
            <button
              onClick={() => handleScan(!doc.scan)}
              className={`w-10 h-5 rounded-full transition-colors relative ${doc.scan ? "bg-purple-500" : "bg-slate-200"}`}
            >
              <span className={`absolute top-0.5 w-4 h-4 rounded-full bg-white shadow transition-transform ${doc.scan ? "translate-x-5" : "translate-x-0.5"}`} />
            </button>
          </div>
          {doc.scan && doc.scanCost && (
            <p className="text-xs text-purple-600 font-medium mt-1">Cost: {doc.scanCost}</p>
          )}
        </div>
      </div>
    </div>
  );
}
