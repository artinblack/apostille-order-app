"use client";

import { useState } from "react";
import { Label } from "@/components/ui/label";
import { PLANS, COUNTRIES, fmt } from "@/lib/pricing";
import type { FormState } from "@/types/order";

interface Props {
  state: FormState;
  onChange: (updates: Partial<FormState>) => void;
  onNext: () => void;
  onBack: () => void;
}

type PlanKey = keyof typeof PLANS;

export default function Step2Plan({ state, onChange, onNext, onBack }: Props) {
  const [errors, setErrors] = useState<Record<string, string>>({});

  function validate() {
    const e: Record<string, string> = {};
    if (!state.selectedPlan)        e.plan    = "Please select a service plan";
    if (!state.destinationCountry)  e.country = "Please select a destination country";
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  function selectPlan(key: PlanKey) {
    const plan = PLANS[key];
    const planSubtotalNum = plan.price * state.docCount;
    onChange({
      selectedPlan:        key,
      planLabel:           plan.label,
      planPrice:           fmt(plan.price),
      planSubtotal:        `${state.docCount} × ${fmt(plan.price)}`,
      planSubtotalAmount:  fmt(planSubtotalNum),
    });
  }

  function setDocCount(n: number) {
    const count = Math.min(10, Math.max(1, n));
    if (state.selectedPlan) {
      const plan = PLANS[state.selectedPlan as PlanKey];
      const planSubtotalNum = plan.price * count;
      onChange({
        docCount:           count,
        planSubtotal:       `${count} × ${fmt(plan.price)}`,
        planSubtotalAmount: fmt(planSubtotalNum),
      });
    } else {
      onChange({ docCount: count });
    }
  }

  function handleNext() {
    if (validate()) onNext();
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold text-slate-900">Choose Your Service Plan</h2>
        <p className="text-slate-500 mt-1 text-sm">Price is per document.</p>
      </div>

      {errors.plan && <p className="text-sm text-red-500">{errors.plan}</p>}

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {(Object.keys(PLANS) as PlanKey[]).map(key => {
          const plan = PLANS[key];
          const active = state.selectedPlan === key;
          return (
            <button
              key={key}
              onClick={() => selectPlan(key)}
              className={`text-left rounded-xl border-2 p-5 transition-all ${
                active
                  ? "border-amber-500 bg-amber-50 shadow-md"
                  : "border-slate-200 hover:border-amber-300 bg-white"
              }`}
            >
              <div className="font-bold text-slate-900 text-lg">{plan.label}</div>
              <div className="text-3xl font-extrabold text-amber-600 mt-1">
                ${plan.price}<span className="text-base font-normal text-slate-500">/doc</span>
              </div>
              <div className="text-xs text-slate-500 mt-2 font-medium">{plan.turnaround}</div>
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <Label>Number of Documents <span className="text-red-500">*</span></Label>
          <div className="flex items-center gap-3">
            <button
              onClick={() => setDocCount(state.docCount - 1)}
              disabled={state.docCount <= 1}
              className="w-9 h-9 rounded-lg border border-slate-200 flex items-center justify-center text-slate-600 hover:bg-slate-50 disabled:opacity-40"
            >−</button>
            <span className="text-xl font-semibold w-6 text-center">{state.docCount}</span>
            <button
              onClick={() => setDocCount(state.docCount + 1)}
              disabled={state.docCount >= 10}
              className="w-9 h-9 rounded-lg border border-slate-200 flex items-center justify-center text-slate-600 hover:bg-slate-50 disabled:opacity-40"
            >+</button>
            <span className="text-sm text-slate-500">(max 10)</span>
          </div>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="country">Destination Country <span className="text-red-500">*</span></Label>
          <select
            id="country"
            value={state.destinationCountry}
            onChange={e => onChange({ destinationCountry: e.target.value })}
            className={`w-full h-10 rounded-md border bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring ${
              errors.country ? "border-red-400" : "border-input"
            }`}
          >
            <option value="">Select country…</option>
            {COUNTRIES.map(c => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
          {errors.country && <p className="text-xs text-red-500">{errors.country}</p>}
        </div>
      </div>

      {state.selectedPlan && (
        <div className="bg-amber-50 border border-amber-200 rounded-lg px-4 py-3 text-sm text-amber-800">
          <span className="font-semibold">{state.planSubtotal}</span> = <span className="font-bold">{state.planSubtotalAmount}</span>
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
