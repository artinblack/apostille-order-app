"use client";

import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { SHIPPING, fmt } from "@/lib/pricing";
import { COUNTRIES } from "@/lib/pricing";
import type { FormState } from "@/types/order";

interface Props {
  state: FormState;
  onChange: (updates: Partial<FormState>) => void;
  onNext: () => void;
  onBack: () => void;
}

type ShippingKey = keyof typeof SHIPPING;

const PHONE_CODES = [
  "+1","+44","+91","+52","+55","+33","+49","+34","+39","+7","+86","+81","+82",
  "+61","+64","+27","+971","+966","+20","+234","+254","+62","+60","+65","+63",
  "+92","+880","+94","+98","+90","+380","+48","+31","+32","+41","+43","+46","+47",
  "+45","+358",
];

export default function Step4Return({ state, onChange, onNext, onBack }: Props) {
  const [errors, setErrors] = useState<Record<string, string>>({});

  function setShipping(key: ShippingKey) {
    const s = SHIPPING[key];
    const costStr = fmt(s.cost);
    onChange({
      shippingMethod:    key,
      returnMailing:     s.label,
      returnMailingLabel: s.labelShort,
      shippingCost:      costStr,
      shippingSubtotal:  costStr,
      noShipping:        key === "none" ? "yes" : "no",
    });
  }

  function handlePhoneChange(number: string) {
    const combined = `${state.returnPhoneCode}${number}`;
    onChange({ returnPhoneNumber: number, returnPhone: combined });
  }

  function handleCodeChange(code: string) {
    const combined = `${code}${state.returnPhoneNumber}`;
    onChange({ returnPhoneCode: code, returnPhone: combined });
  }

  function validate() {
    const e: Record<string, string> = {};
    if (!state.returnName.trim())    e.returnName    = "Required";
    if (!state.returnAddress.trim()) e.returnAddress = "Required";
    if (!state.returnCity.trim())    e.returnCity    = "Required";
    if (!state.returnState.trim())   e.returnState   = "Required";
    if (!state.returnPostal.trim())  e.returnPostal  = "Required";
    if (!state.returnCountry.trim()) e.returnCountry = "Required";
    if (!state.shippingMethod)       e.shipping      = "Please select a shipping method";
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  function handleNext() {
    if (validate()) onNext();
  }

  const field = (
    id: keyof FormState,
    label: string,
    placeholder: string,
    required = true,
    half = false
  ) => (
    <div className={`space-y-1.5 ${half ? "" : ""}`}>
      <Label htmlFor={id as string}>
        {label} {required && <span className="text-red-500">*</span>}
      </Label>
      <Input
        id={id as string}
        value={state[id] as string}
        onChange={e => onChange({ [id]: e.target.value })}
        placeholder={placeholder}
        className={errors[id as string] ? "border-red-400" : ""}
      />
      {errors[id as string] && (
        <p className="text-xs text-red-500">{errors[id as string]}</p>
      )}
    </div>
  );

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold text-slate-900">Return Mailing Address</h2>
        <p className="text-slate-500 mt-1 text-sm">Where should we ship your apostilled documents?</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {field("returnName",    "Full Name",    "Jane Smith")}
        {field("returnCompany", "Company",      "Acme Corp", false)}
        <div className="sm:col-span-2">
          {field("returnAddress", "Street Address", "123 Main St")}
        </div>
        {field("returnCity",    "City",         "New York")}
        {field("returnState",   "State / Province", "NY")}
        {field("returnPostal",  "Postal Code",  "10001")}

        <div className="space-y-1.5">
          <Label htmlFor="returnCountry">Country <span className="text-red-500">*</span></Label>
          <select
            id="returnCountry"
            value={state.returnCountry}
            onChange={e => onChange({ returnCountry: e.target.value })}
            className={`w-full h-10 rounded-md border bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring ${
              errors.returnCountry ? "border-red-400" : "border-input"
            }`}
          >
            <option value="">Select country…</option>
            {COUNTRIES.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
          {errors.returnCountry && <p className="text-xs text-red-500">{errors.returnCountry}</p>}
        </div>

        <div className="space-y-1.5">
          <Label>Contact Phone (optional)</Label>
          <div className="flex gap-2">
            <select
              value={state.returnPhoneCode || "+1"}
              onChange={e => handleCodeChange(e.target.value)}
              className="h-10 rounded-md border border-input bg-background px-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring w-20 shrink-0"
            >
              {PHONE_CODES.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
            <Input
              type="tel"
              value={state.returnPhoneNumber}
              onChange={e => handlePhoneChange(e.target.value.replace(/\D/g, ""))}
              placeholder="5551234567"
              className="flex-1"
            />
          </div>
        </div>
      </div>

      {/* Shipping method */}
      <div className="space-y-3">
        <Label>Return Shipping Method <span className="text-red-500">*</span></Label>
        {errors.shipping && <p className="text-xs text-red-500">{errors.shipping}</p>}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {(Object.keys(SHIPPING) as ShippingKey[]).map(key => {
            const s = SHIPPING[key];
            const active = state.shippingMethod === key;
            return (
              <button
                key={key}
                onClick={() => setShipping(key)}
                className={`text-left rounded-xl border-2 p-4 transition-all ${
                  active
                    ? "border-amber-500 bg-amber-50"
                    : "border-slate-200 hover:border-amber-300 bg-white"
                }`}
              >
                <div className="font-semibold text-slate-800 text-sm">{s.label}</div>
                <div className={`text-lg font-bold mt-1 ${s.cost === 0 ? "text-green-600" : "text-amber-600"}`}>
                  {s.cost === 0 ? "Free" : `$${s.cost}`}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* FedEx signature */}
      {state.shippingMethod && state.shippingMethod !== "none" && (
        <div className="flex items-center gap-3 bg-slate-50 border border-slate-200 rounded-lg px-4 py-3">
          <input
            id="fedexSig"
            type="checkbox"
            checked={state.fedexSignature === "yes"}
            onChange={e => onChange({ fedexSignature: e.target.checked ? "yes" : "no" })}
            className="w-4 h-4"
          />
          <Label htmlFor="fedexSig" className="cursor-pointer text-sm">
            Require FedEx signature on delivery
          </Label>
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
