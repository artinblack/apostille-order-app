"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Separator } from "@/components/ui/separator";
import SignaturePad from "@/components/SignaturePad";
import PriceSummary from "@/components/PriceSummary";
import dynamic from "next/dynamic";
import type { FormState } from "@/types/order";
import { PLANS, PAYPAL_FEE_RATE, fmt } from "@/lib/pricing";

const PayPalButton = dynamic(() => import("@/components/PayPalButton"), { ssr: false });

interface Props {
  state: FormState;
  onChange: (updates: Partial<FormState>) => void;
  onSubmit: () => Promise<void>;
  onBack: () => void;
  submitting: boolean;
}

export default function Step5ReviewPay({ state, onChange, onSubmit, onBack, submitting }: Props) {
  const [errors, setErrors]   = useState<Record<string, string>>({});
  const [paypalDone, setPaypalDone] = useState(false);

  const plan        = state.selectedPlan ? PLANS[state.selectedPlan as keyof typeof PLANS] : null;
  const baseNum     = (plan ? plan.price * state.docCount : 0)
    + parseFloat(state.addonsSubtotal?.replace("$", "") || "0")
    + parseFloat(state.shippingCost?.replace("$", "") || "0");
  const paypalFeeNum = state.paymentMethod === "paypal" ? baseNum * PAYPAL_FEE_RATE : 0;
  const totalNum     = baseNum + paypalFeeNum;

  function syncTotals(method: "paypal" | "zelle") {
    const fee   = method === "paypal" ? baseNum * PAYPAL_FEE_RATE : 0;
    const total = baseNum + fee;
    onChange({
      paymentMethod:   method,
      paypalFee:       fmt(fee),
      orderBaseTotal:  fmt(baseNum),
      orderTotal:      fmt(total),
    });
  }

  function validate() {
    const e: Record<string, string> = {};
    if (!state.signature)     e.signature = "Please sign the form";
    if (!state.signatureDate) e.date      = "Please enter the date";
    if (!state.paymentMethod) e.payment   = "Please select a payment method";
    if (state.paymentMethod === "paypal" && !paypalDone)
      e.paypal = "Please complete PayPal payment first";
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h2 className="text-2xl font-semibold tracking-tight">Review & Pay</h2>
        <p className="text-muted-foreground text-sm">Review your order, sign, and complete payment.</p>
      </div>

      {/* Price summary */}
      <PriceSummary state={state} />

      {/* Order recap */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Order Summary</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm text-muted-foreground">
          <div className="grid grid-cols-2 gap-x-4 gap-y-1.5">
            <span className="font-medium text-foreground">Name</span>
            <span>{state.firstName} {state.lastName}</span>
            <span className="font-medium text-foreground">Email</span>
            <span>{state.email}</span>
            <span className="font-medium text-foreground">Plan</span>
            <span>{state.planLabel} ({state.planPrice}/doc × {state.docCount})</span>
            <span className="font-medium text-foreground">Destination</span>
            <span>{state.destinationCountry}</span>
            <span className="font-medium text-foreground">Ship to</span>
            <span>{state.returnName}, {state.returnCity} — {state.returnMailingLabel || state.returnMailing}</span>
          </div>
        </CardContent>
      </Card>

      {/* Signature */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Acknowledgement & Signature</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-xs text-muted-foreground leading-relaxed">
            By signing below I confirm all information is accurate and authorize US Authentication
            Services to process my documents for apostille certification.
          </p>
          <SignaturePad
            value={state.signature}
            onChange={sig => onChange({ signature: sig })}
          />
          {errors.signature && <p className="text-xs text-destructive">{errors.signature}</p>}
          <div className="space-y-2">
            <Label htmlFor="sigDate">
              Date <span className="text-destructive">*</span>
            </Label>
            <Input
              id="sigDate"
              type="date"
              value={state.signatureDate}
              onChange={e => onChange({ signatureDate: e.target.value })}
              className="max-w-[200px]"
              aria-invalid={!!errors.date}
            />
            {errors.date && <p className="text-xs text-destructive">{errors.date}</p>}
          </div>
        </CardContent>
      </Card>

      {/* Payment */}
      <div className="space-y-4">
        <div className="space-y-1">
          <Label className="text-base font-semibold">
            Payment Method <span className="text-destructive">*</span>
          </Label>
          {errors.payment && <p className="text-xs text-destructive">{errors.payment}</p>}
        </div>

        <RadioGroup
          value={state.paymentMethod}
          onValueChange={v => v && syncTotals(v as "paypal" | "zelle")}
          className="grid grid-cols-2 gap-3"
        >
          {(["paypal", "zelle"] as const).map(method => (
            <Label
              key={method}
              htmlFor={`pay-${method}`}
              className={`flex flex-col rounded-xl border-2 p-4 cursor-pointer transition-all ${
                state.paymentMethod === method
                  ? "border-amber-500 bg-amber-50/50 shadow-sm"
                  : "border-border bg-card hover:border-amber-300"
              }`}
            >
              <RadioGroupItem value={method} id={`pay-${method}`} className="sr-only" />
              <span className="font-semibold capitalize">{method}</span>
              <span className="text-xs text-muted-foreground mt-0.5">
                {method === "paypal"
                  ? `Credit card · 4% fee → ${fmt(baseNum * (1 + PAYPAL_FEE_RATE))}`
                  : `Bank transfer · No fee → ${fmt(baseNum)}`}
              </span>
            </Label>
          ))}
        </RadioGroup>

        {/* PayPal flow */}
        {state.paymentMethod === "paypal" && (
          <Card>
            <CardContent className="pt-5 space-y-3">
              {!paypalDone ? (
                <>
                  <p className="text-sm text-muted-foreground">
                    Complete payment of <strong className="text-foreground">{fmt(totalNum)}</strong> to submit your order.
                  </p>
                  {errors.paypal && <p className="text-xs text-destructive">{errors.paypal}</p>}
                  <div className="max-w-sm">
                    <PayPalButton
                      baseTotal={baseNum}
                      onApprove={data => {
                        onChange({
                          paypalOrderId:       data.orderId,
                          paypalTransactionId: data.transactionId,
                          paypalPayer:         data.payer,
                          paypalPayerEmail:    data.payerEmail,
                          paypalFee:           data.fee,
                        });
                        setPaypalDone(true);
                        setTimeout(() => {
                          if (state.signature && state.signatureDate) onSubmit();
                        }, 200);
                      }}
                      onError={() =>
                        setErrors(e => ({ ...e, paypal: "PayPal payment failed. Please try again." }))
                      }
                    />
                  </div>
                </>
              ) : (
                <div className="flex items-center gap-2 text-green-700 text-sm font-medium">
                  <span className="text-lg">✓</span>
                  Payment of {fmt(totalNum)} approved — submitting order…
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* Zelle flow */}
        {state.paymentMethod === "zelle" && (
          <Card className="border-blue-200 bg-blue-50/50">
            <CardContent className="pt-5 space-y-4">
              <div>
                <p className="text-sm font-semibold text-blue-900">
                  Send <span className="text-amber-700">{fmt(baseNum)}</span> via Zelle to:
                </p>
                <div className="mt-2 rounded-lg bg-white border border-blue-200 px-4 py-2.5 font-mono text-blue-900 font-bold text-center text-sm">
                  info@usauthentication.com
                </div>
                <p className="text-xs text-blue-600 mt-2">
                  Include your order reference as the payment memo. We confirm once payment is received.
                </p>
              </div>
              <Separator className="bg-blue-200" />
              <div className="space-y-2">
                <Label className="text-sm">Your Zelle email or phone (to match payment)</Label>
                <Input
                  value={state.zellePayerEmail}
                  onChange={e => onChange({ zellePayerEmail: e.target.value })}
                  placeholder="your@email.com or 555-123-4567"
                  className="bg-white"
                />
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      <div className="flex gap-3 pt-1">
        <Button variant="outline" onClick={onBack} disabled={submitting} className="flex-1 h-11">
          ← Back
        </Button>
        {state.paymentMethod === "zelle" && (
          <Button
            onClick={() => { if (validate()) onSubmit(); }}
            disabled={submitting}
            className="flex-1 h-11 bg-amber-600 hover:bg-amber-700 text-white text-base"
          >
            {submitting ? (
              <span className="flex items-center gap-2">
                <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
                </svg>
                Submitting…
              </span>
            ) : "Submit Order →"}
          </Button>
        )}
      </div>
    </div>
  );
}
