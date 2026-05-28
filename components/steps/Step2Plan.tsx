"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { PLANS, COUNTRIES, fmt } from "@/lib/pricing";
import type { FormState } from "@/types/order";

interface Props {
  state: FormState;
  onChange: (updates: Partial<FormState>) => void;
  onNext: () => void;
  onBack: () => void;
}

type PlanKey = keyof typeof PLANS;

const PLAN_BADGES: Record<PlanKey, string> = {
  economy:  "",
  standard: "Popular",
  express:  "Fastest",
};

export default function Step2Plan({ state, onChange, onNext, onBack }: Props) {
  const [errors, setErrors] = useState<Record<string, string>>({});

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
      onChange({
        docCount:           count,
        planSubtotal:       `${count} × ${fmt(plan.price)}`,
        planSubtotalAmount: fmt(plan.price * count),
      });
    } else {
      onChange({ docCount: count });
    }
  }

  function validate() {
    const e: Record<string, string> = {};
    if (!state.selectedPlan)       e.plan    = "Please select a service plan";
    if (!state.destinationCountry) e.country = "Please select a destination country";
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h2 className="text-2xl font-semibold tracking-tight">Choose Your Service Plan</h2>
        <p className="text-muted-foreground text-sm">Pricing is per document processed.</p>
      </div>

      {/* Plan cards */}
      <div className="space-y-2">
        {errors.plan && <p className="text-xs text-destructive">{errors.plan}</p>}
        <RadioGroup
          value={state.selectedPlan}
          onValueChange={v => v && selectPlan(v as PlanKey)}
          className="grid grid-cols-1 sm:grid-cols-3 gap-3"
        >
          {(Object.keys(PLANS) as PlanKey[]).map(key => {
            const plan  = PLANS[key];
            const badge = PLAN_BADGES[key];
            const active = state.selectedPlan === key;
            return (
              <Label
                key={key}
                htmlFor={`plan-${key}`}
                className={`relative flex flex-col rounded-xl border-2 p-5 cursor-pointer transition-all ${
                  active
                    ? "border-amber-500 bg-amber-50/50 shadow-sm"
                    : "border-border bg-card hover:border-amber-300"
                }`}
              >
                <RadioGroupItem value={key} id={`plan-${key}`} className="sr-only" />
                {badge && (
                  <Badge
                    className="absolute -top-2.5 right-4 bg-amber-600 hover:bg-amber-600 text-white text-[10px] px-2"
                  >
                    {badge}
                  </Badge>
                )}
                <span className="font-semibold text-base text-foreground">{plan.label}</span>
                <span className="text-3xl font-extrabold text-amber-600 mt-1.5">
                  ${plan.price}
                  <span className="text-sm font-normal text-muted-foreground">/doc</span>
                </span>
                <span className="text-xs text-muted-foreground mt-2 font-medium">
                  {plan.turnaround}
                </span>
              </Label>
            );
          })}
        </RadioGroup>
      </div>

      <Card>
        <CardContent className="pt-6 space-y-5">
          {/* Document count */}
          <div className="space-y-2">
            <Label>Number of Documents <span className="text-destructive">*</span></Label>
            <div className="flex items-center gap-3">
              <Button
                type="button"
                variant="outline"
                size="icon"
                className="h-9 w-9 rounded-lg"
                onClick={() => setDocCount(state.docCount - 1)}
                disabled={state.docCount <= 1}
              >
                −
              </Button>
              <span className="text-xl font-semibold w-8 text-center tabular-nums">
                {state.docCount}
              </span>
              <Button
                type="button"
                variant="outline"
                size="icon"
                className="h-9 w-9 rounded-lg"
                onClick={() => setDocCount(state.docCount + 1)}
                disabled={state.docCount >= 10}
              >
                +
              </Button>
              <span className="text-sm text-muted-foreground">(max 10)</span>
            </div>
          </div>

          {/* Destination country */}
          <div className="space-y-2">
            <Label htmlFor="country">
              Destination Country <span className="text-destructive">*</span>
            </Label>
            <Select
              value={state.destinationCountry}
              onValueChange={v => onChange({ destinationCountry: v ?? "" })}
            >
              <SelectTrigger id="country" aria-invalid={!!errors.country}>
                <SelectValue placeholder="Select country…" />
              </SelectTrigger>
              <SelectContent>
                {COUNTRIES.map(c => (
                  <SelectItem key={c} value={c}>{c}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.country && (
              <p className="text-xs text-destructive">{errors.country}</p>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Subtotal preview */}
      {state.selectedPlan && (
        <div className="flex items-center justify-between rounded-xl bg-amber-50 border border-amber-200 px-5 py-3.5">
          <span className="text-sm text-amber-800 font-medium">{state.planSubtotal}</span>
          <span className="text-lg font-bold text-amber-700">{state.planSubtotalAmount}</span>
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
