"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import DocumentCard from "@/components/DocumentCard";
import { defaultDoc } from "@/types/order";
import { fmt, TRANSLATION_COST_PER_PAGE, SCAN_COST_PER_DOC } from "@/lib/pricing";
import type { FormState, DocState } from "@/types/order";

interface Props {
  state: FormState;
  onChange: (updates: Partial<FormState>) => void;
  onNext: () => void;
  onBack: () => void;
}

export default function Step3Documents({ state, onChange, onNext, onBack }: Props) {
  const [error, setError] = useState("");

  useEffect(() => {
    const current = state.docs;
    if (current.length === state.docCount) return;
    const updated: DocState[] = Array.from({ length: state.docCount }, (_, i) =>
      current[i] ?? defaultDoc(i + 1)
    );
    onChange({ docs: updated });
  }, [state.docCount]); // eslint-disable-line react-hooks/exhaustive-deps

  function updateDoc(index: number, updates: Partial<DocState>) {
    const updated = state.docs.map(d => d.index === index ? { ...d, ...updates } : d);
    let addonsNum = 0;
    for (const doc of updated) {
      const pages = parseInt(doc.effectivePages || doc.pages) || 0;
      if (doc.translate) addonsNum += pages * TRANSLATION_COST_PER_PAGE;
      if (doc.scan)      addonsNum += SCAN_COST_PER_DOC;
    }
    onChange({ docs: updated, addonsSubtotal: fmt(addonsNum) });
  }

  function validate() {
    if (state.docs.some(d => !d.file)) {
      setError("Please upload a file for each document.");
      return false;
    }
    setError("");
    return true;
  }

  const uploadedCount = state.docs.filter(d => d.file).length;

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between">
        <div className="space-y-1">
          <h2 className="text-2xl font-semibold tracking-tight">Your Documents</h2>
          <p className="text-muted-foreground text-sm">Upload each document and configure add-ons.</p>
        </div>
        <Badge variant="secondary" className="mt-1">
          {uploadedCount} / {state.docCount} uploaded
        </Badge>
      </div>

      {error && (
        <div className="rounded-lg border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive">
          {error}
        </div>
      )}

      <div className="space-y-4">
        {state.docs.map(doc => (
          <DocumentCard
            key={doc.index}
            doc={doc}
            onChange={updates => updateDoc(doc.index, updates)}
          />
        ))}
      </div>

      {state.addonsSubtotal && state.addonsSubtotal !== "$0.00" && (
        <div className="flex items-center justify-between rounded-xl bg-muted/50 border px-5 py-3">
          <span className="text-sm text-muted-foreground">Add-ons subtotal</span>
          <span className="font-semibold text-foreground">{state.addonsSubtotal}</span>
        </div>
      )}

      <div className="flex gap-3">
        <Button variant="outline" onClick={onBack} className="flex-1 h-11">
          ← Back
        </Button>
        <Button
          onClick={() => { if (validate()) onNext(); }}
          className="flex-1 h-11 bg-amber-600 hover:bg-amber-700 text-white text-base"
        >
          Continue →
        </Button>
      </div>
    </div>
  );
}
