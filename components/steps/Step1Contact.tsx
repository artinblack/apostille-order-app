"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { FormState } from "@/types/order";

interface Props {
  state: FormState;
  onChange: (updates: Partial<FormState>) => void;
  onNext: () => void;
}

const PHONE_CODES = [
  { code: "+1",   label: "+1 (US/Canada)" },
  { code: "+44",  label: "+44 (UK)" },
  { code: "+91",  label: "+91 (India)" },
  { code: "+52",  label: "+52 (Mexico)" },
  { code: "+55",  label: "+55 (Brazil)" },
  { code: "+33",  label: "+33 (France)" },
  { code: "+49",  label: "+49 (Germany)" },
  { code: "+34",  label: "+34 (Spain)" },
  { code: "+39",  label: "+39 (Italy)" },
  { code: "+7",   label: "+7 (Russia)" },
  { code: "+86",  label: "+86 (China)" },
  { code: "+81",  label: "+81 (Japan)" },
  { code: "+82",  label: "+82 (South Korea)" },
  { code: "+61",  label: "+61 (Australia)" },
  { code: "+64",  label: "+64 (New Zealand)" },
  { code: "+27",  label: "+27 (South Africa)" },
  { code: "+971", label: "+971 (UAE)" },
  { code: "+966", label: "+966 (Saudi Arabia)" },
  { code: "+20",  label: "+20 (Egypt)" },
  { code: "+234", label: "+234 (Nigeria)" },
  { code: "+62",  label: "+62 (Indonesia)" },
  { code: "+60",  label: "+60 (Malaysia)" },
  { code: "+65",  label: "+65 (Singapore)" },
  { code: "+63",  label: "+63 (Philippines)" },
  { code: "+92",  label: "+92 (Pakistan)" },
  { code: "+880", label: "+880 (Bangladesh)" },
  { code: "+90",  label: "+90 (Turkey)" },
  { code: "+380", label: "+380 (Ukraine)" },
  { code: "+48",  label: "+48 (Poland)" },
  { code: "+31",  label: "+31 (Netherlands)" },
  { code: "+41",  label: "+41 (Switzerland)" },
  { code: "+46",  label: "+46 (Sweden)" },
  { code: "+47",  label: "+47 (Norway)" },
];

export default function Step1Contact({ state, onChange, onNext }: Props) {
  const [errors, setErrors] = useState<Record<string, string>>({});

  function validate() {
    const e: Record<string, string> = {};
    if (!state.firstName.trim()) e.firstName = "First name is required";
    if (!state.lastName.trim())  e.lastName  = "Last name is required";
    if (!state.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(state.email))
      e.email = "A valid email address is required";
    if (!state.phoneNumber.trim()) e.phoneNumber = "Phone number is required";
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  function handlePhoneChange(number: string) {
    onChange({ phoneNumber: number, phone: `${state.phoneCode || "+1"}${number}` });
  }

  function handleCodeChange(code: string) {
    onChange({ phoneCode: code, phone: `${code}${state.phoneNumber}` });
  }

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h2 className="text-2xl font-semibold tracking-tight">Contact Information</h2>
        <p className="text-muted-foreground text-sm">Who should we contact about this order?</p>
      </div>

      <Card>
        <CardContent className="pt-6 space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="firstName">
                First Name <span className="text-destructive">*</span>
              </Label>
              <Input
                id="firstName"
                value={state.firstName}
                onChange={e => onChange({ firstName: e.target.value })}
                placeholder="John"
                aria-invalid={!!errors.firstName}
              />
              {errors.firstName && (
                <p className="text-xs text-destructive">{errors.firstName}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="lastName">
                Last Name <span className="text-destructive">*</span>
              </Label>
              <Input
                id="lastName"
                value={state.lastName}
                onChange={e => onChange({ lastName: e.target.value })}
                placeholder="Smith"
                aria-invalid={!!errors.lastName}
              />
              {errors.lastName && (
                <p className="text-xs text-destructive">{errors.lastName}</p>
              )}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="email">
              Email Address <span className="text-destructive">*</span>
            </Label>
            <Input
              id="email"
              type="email"
              value={state.email}
              onChange={e => onChange({ email: e.target.value })}
              placeholder="john.smith@example.com"
              aria-invalid={!!errors.email}
            />
            {errors.email && (
              <p className="text-xs text-destructive">{errors.email}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="phoneNumber">
              Phone Number <span className="text-destructive">*</span>
            </Label>
            <div className="flex gap-2">
              <Select
                value={state.phoneCode || "+1"}
                onValueChange={v => handleCodeChange(v ?? "+1")}
              >
                <SelectTrigger className="w-40 shrink-0">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {PHONE_CODES.map(pc => (
                    <SelectItem key={pc.code} value={pc.code}>
                      {pc.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Input
                id="phoneNumber"
                type="tel"
                value={state.phoneNumber}
                onChange={e => handlePhoneChange(e.target.value.replace(/\D/g, ""))}
                placeholder="5551234567"
                aria-invalid={!!errors.phoneNumber}
              />
            </div>
            {errors.phoneNumber && (
              <p className="text-xs text-destructive">{errors.phoneNumber}</p>
            )}
          </div>
        </CardContent>
      </Card>

      <Button
        onClick={() => { if (validate()) onNext(); }}
        className="w-full bg-amber-600 hover:bg-amber-700 text-white h-11 text-base"
      >
        Continue →
      </Button>
    </div>
  );
}
