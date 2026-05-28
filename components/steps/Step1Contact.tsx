"use client";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { FormState } from "@/types/order";
import { useState } from "react";

interface Props {
  state: FormState;
  onChange: (updates: Partial<FormState>) => void;
  onNext: () => void;
}

const PHONE_CODES = [
  { code: "+1",   country: "US/Canada" },
  { code: "+44",  country: "UK" },
  { code: "+91",  country: "India" },
  { code: "+52",  country: "Mexico" },
  { code: "+55",  country: "Brazil" },
  { code: "+33",  country: "France" },
  { code: "+49",  country: "Germany" },
  { code: "+34",  country: "Spain" },
  { code: "+39",  country: "Italy" },
  { code: "+7",   country: "Russia" },
  { code: "+86",  country: "China" },
  { code: "+81",  country: "Japan" },
  { code: "+82",  country: "South Korea" },
  { code: "+61",  country: "Australia" },
  { code: "+64",  country: "New Zealand" },
  { code: "+27",  country: "South Africa" },
  { code: "+971", country: "UAE" },
  { code: "+966", country: "Saudi Arabia" },
  { code: "+20",  country: "Egypt" },
  { code: "+234", country: "Nigeria" },
  { code: "+254", country: "Kenya" },
  { code: "+62",  country: "Indonesia" },
  { code: "+60",  country: "Malaysia" },
  { code: "+65",  country: "Singapore" },
  { code: "+63",  country: "Philippines" },
  { code: "+92",  country: "Pakistan" },
  { code: "+880", country: "Bangladesh" },
  { code: "+94",  country: "Sri Lanka" },
  { code: "+98",  country: "Iran" },
  { code: "+90",  country: "Turkey" },
  { code: "+380", country: "Ukraine" },
  { code: "+48",  country: "Poland" },
  { code: "+31",  country: "Netherlands" },
  { code: "+32",  country: "Belgium" },
  { code: "+41",  country: "Switzerland" },
  { code: "+43",  country: "Austria" },
  { code: "+46",  country: "Sweden" },
  { code: "+47",  country: "Norway" },
  { code: "+45",  country: "Denmark" },
  { code: "+358", country: "Finland" },
];

export default function Step1Contact({ state, onChange, onNext }: Props) {
  const [errors, setErrors] = useState<Record<string, string>>({});

  function validate() {
    const e: Record<string, string> = {};
    if (!state.firstName.trim()) e.firstName = "Required";
    if (!state.lastName.trim())  e.lastName  = "Required";
    if (!state.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(state.email))
      e.email = "Valid email required";
    if (!state.phoneNumber.trim()) e.phoneNumber = "Required";
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  function handlePhoneChange(number: string) {
    const combined = `${state.phoneCode}${number}`;
    onChange({ phoneNumber: number, phone: combined });
  }

  function handleCodeChange(code: string) {
    const combined = `${code}${state.phoneNumber}`;
    onChange({ phoneCode: code, phone: combined });
  }

  function handleNext() {
    if (validate()) onNext();
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold text-slate-900">Contact Information</h2>
        <p className="text-slate-500 mt-1 text-sm">Tell us who this order is for.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <Label htmlFor="firstName">First Name <span className="text-red-500">*</span></Label>
          <Input
            id="firstName"
            value={state.firstName}
            onChange={e => onChange({ firstName: e.target.value })}
            placeholder="John"
            className={errors.firstName ? "border-red-400" : ""}
          />
          {errors.firstName && <p className="text-xs text-red-500">{errors.firstName}</p>}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="lastName">Last Name <span className="text-red-500">*</span></Label>
          <Input
            id="lastName"
            value={state.lastName}
            onChange={e => onChange({ lastName: e.target.value })}
            placeholder="Smith"
            className={errors.lastName ? "border-red-400" : ""}
          />
          {errors.lastName && <p className="text-xs text-red-500">{errors.lastName}</p>}
        </div>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="email">Email Address <span className="text-red-500">*</span></Label>
        <Input
          id="email"
          type="email"
          value={state.email}
          onChange={e => onChange({ email: e.target.value })}
          placeholder="john.smith@example.com"
          className={errors.email ? "border-red-400" : ""}
        />
        {errors.email && <p className="text-xs text-red-500">{errors.email}</p>}
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="phoneNumber">Phone Number <span className="text-red-500">*</span></Label>
        <div className="flex gap-2">
          <select
            value={state.phoneCode || "+1"}
            onChange={e => handleCodeChange(e.target.value)}
            className="h-10 rounded-md border border-input bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring w-36 shrink-0"
          >
            {PHONE_CODES.map(pc => (
              <option key={pc.code} value={pc.code}>
                {pc.code} ({pc.country})
              </option>
            ))}
          </select>
          <Input
            id="phoneNumber"
            type="tel"
            value={state.phoneNumber}
            onChange={e => handlePhoneChange(e.target.value.replace(/\D/g, ""))}
            placeholder="5551234567"
            className={`flex-1 ${errors.phoneNumber ? "border-red-400" : ""}`}
          />
        </div>
        {errors.phoneNumber && <p className="text-xs text-red-500">{errors.phoneNumber}</p>}
      </div>

      <button
        onClick={handleNext}
        className="w-full bg-amber-600 hover:bg-amber-700 text-white font-semibold py-3 px-6 rounded-lg transition-colors"
      >
        Continue →
      </button>
    </div>
  );
}
