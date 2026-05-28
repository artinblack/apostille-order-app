"use client";

import { useState, useEffect } from "react";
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

  // Sync docs array length to docCount whenever it changes
  useEffect(() => {
    const current = state.docs;
    if (current.length === state.docCount) return;
    const updated: DocState[] = Array.from({ length: state.docCount }, (_, i) => {
      return current[i] ?? defaultDoc(i + 1);
    });
    onChange({ docs: updated });
  }, [state.docCount]); // eslint-disable-line react-hooks/exhaustive-deps

  function updateDoc(index: number, updates: Partial<DocState>) {
    const updated = state.docs.map(d =>
      d.index === index ? { ...d, ...updates } : d
    );
    // Recalculate addons subtotal
    let addonsNum = 0;
    for (const doc of updated) {
      const pages = parseInt(doc.effectivePages || doc.pages) || 0;
      if (doc.translate) addonsNum += pages * TRANSLATION_COST_PER_PAGE;
      if (doc.scan)      addonsNum += SCAN_COST_PER_DOC;
    }
    onChange({
      docs: updated,
      addonsSubtotal: fmt(addonsNum),
    });
  }

  function validate() {
    const missing = state.docs.some(d => !d.file);
    if (missing) {
      setError("Please upload a file for each document.");
      return false;
    }
    setError("");
    return true;
  }

  function handleNext() {
    if (validate()) onNext();
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold text-slate-900">Your Documents</h2>
        <p className="text-slate-500 mt-1 text-sm">
          Upload each document and configure any add-ons.
        </p>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-3 rounded-lg">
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
        <div className="bg-slate-50 border border-slate-200 rounded-lg px-4 py-3 text-sm text-slate-700">
          Add-ons subtotal: <span className="font-bold">{state.addonsSubtotal}</span>
        </div>
      )}

      <div className="flex gap-3">
        <button
          onClick={onBack}
          className="flex-1 border border-slate-300 text-slate-700 font-semibold py-3 px-6 rounded-lg hover:bg-slate-50 transition-colors"
        >
          ← Back
        </button>
        <button
          onClick={handleNext}
          className="flex-1 bg-amber-600 hover:bg-amber-700 text-white font-semibold py-3 px-6 rounded-lg transition-colors"
        >
          Continue →
        </button>
      </div>
    </div>
  );
}
