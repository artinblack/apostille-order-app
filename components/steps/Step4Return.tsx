"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { SHIPPING, fmt, COUNTRIES } from "@/lib/pricing";
import type { FormState } from "@/types/order";

interface Props {
  state: FormState;
  onChange: (updates: Partial<FormState>) => void;
  onNext: () => void;
  onBack: () => void;
}

type ShippingKey = keyof typeof SHIPPING;

const PHONE_CODES = [
  "+1","+44","+91","+52","+55","+33","+49","+34","+39","+7",
  "+86","+81","+82","+61","+971","+966","+62","+65","+92",
  "+90","+380","+48","+31","+41","+46","+47","+45",
];

export default function Step4Return({ state, onChange, onNext, onBack }: Props) {
  const [errors, setErrors] = useState<Record<string, string>>({});

  function setShipping(key: ShippingKey) {
    const s = SHIPPING[key];
    const cost = fmt(s.cost);
    onChange({
      shippingMethod:     key,
      returnMailing:      s.label,
      returnMailingLabel: s.labelShort,
      shippingCost:       cost,
      shippingSubtotal:   cost,
      noShipping:         key === "none" ? "yes" : "no",
    });
  }

  function validate() {
    const e: Record<string, string> = {};
    if (!state.returnName.trim())    e.returnName    = "Required";
    if (!state.returnAddress.trim()) e.returnAddress = "Required";
    if (!state.returnCity.trim())    e.returnCity    = "Required";
    if (!state.returnState.trim())   e.returnState   = "Required";
    if (!state.returnPostal.trim())  e.returnPostal  = "Required";
    if (!state.returnCountry)        e.returnCountry = "Required";
    if (!state.shippingMethod)       e.shipping      = "Please select a shipping method";
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  const F = ({
    id, label, placeholder, required = true,
  }: { id: keyof FormState; label: string; placeholder: string; required?: boolean }) => (
    <div className="space-y-2">
      <Label htmlFor={id as string}>
        {label} {required && <span className="text-destructive">*</span>}
      </Label>
      <Input
        id={id as string}
        value={state[id] as string}
        onChange={e => onChange({ [id]: e.target.value })}
        placeholder={placeholder}
        aria-invalid={!!errors[id as string]}
      />
      {errors[id as string] && (
        <p className="text-xs text-destructive">{errors[id as string]}</p>
      )}
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h2 className="text-2xl font-semibold tracking-tight">Return Mailing</h2>
        <p className="text-muted-foreground text-sm">Where should we ship your apostilled documents?</p>
      </div>

      {/* Address fields */}
      <Card>
        <CardContent className="pt-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <F id="returnName"    label="Full Name"    placeholder="Jane Smith" />
            <F id="returnCompany" label="Company"      placeholder="Acme Corp (optional)" required={false} />
          </div>
          <F id="returnAddress" label="Street Address" placeholder="123 Main Street" />
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="sm:col-span-2 space-y-2">
              <F id="returnCity"   label="City"         placeholder="New York" />
            </div>
            <F id="returnState"  label="State / Province" placeholder="NY" />
            <F id="returnPostal" label="Postal Code"    placeholder="10001" />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>
                Country <span className="text-destructive">*</span>
              </Label>
              <Select
                value={state.returnCountry}
                onValueChange={v => onChange({ returnCountry: v ?? "" })}
              >
                <SelectTrigger aria-invalid={!!errors.returnCountry}>
                  <SelectValue placeholder="Select country…" />
                </SelectTrigger>
                <SelectContent>
                  {COUNTRIES.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                </SelectContent>
              </Select>
              {errors.returnCountry && <p className="text-xs text-destructive">{errors.returnCountry}</p>}
            </div>

            <div className="space-y-2">
              <Label>Contact Phone (optional)</Label>
              <div className="flex gap-2">
                <Select
                  value={state.returnPhoneCode || "+1"}
                  onValueChange={code => code && onChange({
                    returnPhoneCode: code,
                    returnPhone: `${code}${state.returnPhoneNumber}`,
                  })}
                >
                  <SelectTrigger className="w-24 shrink-0">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {PHONE_CODES.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                  </SelectContent>
                </Select>
                <Input
                  type="tel"
                  value={state.returnPhoneNumber}
                  onChange={e => {
                    const n = e.target.value.replace(/\D/g, "");
                    onChange({
                      returnPhoneNumber: n,
                      returnPhone: `${state.returnPhoneCode || "+1"}${n}`,
                    });
                  }}
                  placeholder="5551234567"
                />
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Shipping method */}
      <div className="space-y-3">
        <Label className="text-base font-semibold">
          Return Shipping <span className="text-destructive">*</span>
        </Label>
        {errors.shipping && <p className="text-xs text-destructive">{errors.shipping}</p>}
        <RadioGroup
          value={state.shippingMethod}
          onValueChange={v => v && setShipping(v as ShippingKey)}
          className="grid grid-cols-1 sm:grid-cols-3 gap-3"
        >
          {(Object.keys(SHIPPING) as ShippingKey[]).map(key => {
            const s = SHIPPING[key];
            return (
              <Label
                key={key}
                htmlFor={`ship-${key}`}
                className={`flex flex-col rounded-xl border-2 p-4 cursor-pointer transition-all ${
                  state.shippingMethod === key
                    ? "border-amber-500 bg-amber-50/50 shadow-sm"
                    : "border-border bg-card hover:border-amber-300"
                }`}
              >
                <RadioGroupItem value={key} id={`ship-${key}`} className="sr-only" />
                <span className="font-medium text-sm text-foreground">{s.label}</span>
                <span className={`text-xl font-bold mt-1 ${s.cost === 0 ? "text-green-600" : "text-amber-600"}`}>
                  {s.cost === 0 ? "Free" : `$${s.cost}`}
                </span>
              </Label>
            );
          })}
        </RadioGroup>
      </div>

      {/* FedEx signature */}
      {state.shippingMethod && state.shippingMethod !== "none" && (
        <div className="flex items-center justify-between rounded-xl border bg-card px-5 py-4">
          <div>
            <p className="text-sm font-medium">Require FedEx signature on delivery</p>
            <p className="text-xs text-muted-foreground mt-0.5">Recommended for high-value documents</p>
          </div>
          <Switch
            checked={state.fedexSignature === "yes"}
            onCheckedChange={v => onChange({ fedexSignature: v ? "yes" : "no" })}
          />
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
