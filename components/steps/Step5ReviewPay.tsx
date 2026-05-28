"use client";

import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [paypalDone, setPaypalDone] = useState(false);

  const plan = state.selectedPlan ? PLANS[state.selectedPlan as keyof typeof PLANS] : null;
  const planSubtotalNum = plan ? plan.price * state.docCount : 0;
  const addonsNum       = parseFloat(state.addonsSubtotal?.replace("$", "") || "0");
  const shippingNum     = parseFloat(state.shippingCost?.replace("$", "") || "0");
  const baseNum         = planSubtotalNum + addonsNum + shippingNum;
  const paypalFeeNum    = state.paymentMethod === "paypal" ? baseNum * PAYPAL_FEE_RATE : 0;
  const totalNum        = baseNum + paypalFeeNum;

  function syncTotals(method: "paypal" | "zelle") {
    const fee    = method === "paypal" ? baseNum * PAYPAL_FEE_RATE : 0;
    const total  = baseNum + fee;
    onChange({
      paymentMethod:   method,
      paypalFee:       fmt(fee),
      orderBaseTotal:  fmt(baseNum),
      orderTotal:      fmt(total),
    });
  }

  function validate() {
    const e: Record<string, string> = {};
    if (!state.signature)           e.signature = "Please sign the form";
    if (!state.signatureDate)       e.date       = "Please enter the date";
    if (!state.paymentMethod)       e.payment    = "Please select a payment method";
    if (state.paymentMethod === "paypal" && !paypalDone)
      e.paypal = "Please complete PayPal payment first";
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  async function handleZelleSubmit() {
    if (validate()) await onSubmit();
  }

  function handlePaypalApprove(data: {
    orderId: string;
    transactionId: string;
    payer: string;
    payerEmail: string;
    fee: string;
  }) {
    onChange({
      paypalOrderId:       data.orderId,
      paypalTransactionId: data.transactionId,
      paypalPayer:         data.payer,
      paypalPayerEmail:    data.payerEmail,
      paypalFee:           data.fee,
    });
    setPaypalDone(true);
  }

  // Auto-submit after PayPal approval
  useState(() => {
    if (paypalDone && state.paymentMethod === "paypal") {
      onSubmit();
    }
  });

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold text-slate-900">Review & Pay</h2>
        <p className="text-slate-500 mt-1 text-sm">Almost done — review your order and sign.</p>
      </div>

      <PriceSummary state={{ ...state, paymentMethod: state.paymentMethod }} />

      {/* Order details recap */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-2 text-sm">
        <h3 className="font-semibold text-slate-800">Order Details</h3>
        <div className="text-slate-600 space-y-1">
          <p><span className="font-medium">Name:</span> {state.firstName} {state.lastName}</p>
          <p><span className="font-medium">Email:</span> {state.email}</p>
          <p><span className="font-medium">Plan:</span> {state.planLabel} ({state.planPrice}/doc)</p>
          <p><span className="font-medium">Documents:</span> {state.docCount}</p>
          <p><span className="font-medium">Destination:</span> {state.destinationCountry}</p>
          <p><span className="font-medium">Shipping to:</span> {state.returnName}, {state.returnCity} — {state.returnMailing}</p>
        </div>
      </div>

      {/* Signature */}
      <div className="space-y-3">
        <h3 className="font-semibold text-slate-800">Acknowledgement & Signature</h3>
        <p className="text-xs text-slate-500 leading-relaxed">
          By signing below, I confirm that all information provided is accurate and I authorize
          US Authentication Services to process my documents for apostille certification.
        </p>
        <SignaturePad
          value={state.signature}
          onChange={sig => onChange({ signature: sig })}
        />
        {errors.signature && <p className="text-xs text-red-500">{errors.signature}</p>}

        <div className="space-y-1.5">
          <Label htmlFor="sigDate">Date <span className="text-red-500">*</span></Label>
          <Input
            id="sigDate"
            type="date"
            value={state.signatureDate}
            onChange={e => onChange({ signatureDate: e.target.value })}
            className={`max-w-xs ${errors.date ? "border-red-400" : ""}`}
          />
          {errors.date && <p className="text-xs text-red-500">{errors.date}</p>}
        </div>
      </div>

      {/* Payment method selection */}
      <div className="space-y-3">
        <h3 className="font-semibold text-slate-800">Payment Method</h3>
        {errors.payment && <p className="text-xs text-red-500">{errors.payment}</p>}

        <div className="grid grid-cols-2 gap-3">
          {(["paypal", "zelle"] as const).map(method => (
            <button
              key={method}
              onClick={() => syncTotals(method)}
              className={`rounded-xl border-2 p-4 text-left transition-all ${
                state.paymentMethod === method
                  ? "border-amber-500 bg-amber-50"
                  : "border-slate-200 hover:border-amber-300 bg-white"
              }`}
            >
              <div className="font-semibold text-slate-800 capitalize">{method}</div>
              {method === "paypal" && (
                <div className="text-xs text-slate-500 mt-0.5">
                  Credit card · 4% fee → {fmt(totalNum)}
                </div>
              )}
              {method === "zelle" && (
                <div className="text-xs text-slate-500 mt-0.5">
                  Bank transfer · No fee → {fmt(baseNum)}
                </div>
              )}
            </button>
          ))}
        </div>

        {/* PayPal button */}
        {state.paymentMethod === "paypal" && (
          <div className="space-y-2">
            {!paypalDone ? (
              <>
                <p className="text-sm text-slate-600">
                  Complete payment of <strong>{fmt(totalNum)}</strong> via PayPal to submit your order.
                </p>
                {errors.paypal && <p className="text-xs text-red-500">{errors.paypal}</p>}
                <div className="max-w-sm">
                  <PayPalButton
                    baseTotal={baseNum}
                    onApprove={data => {
                      handlePaypalApprove(data);
                      // Validate then auto-submit
                      setTimeout(() => {
                        if (state.signature && state.signatureDate) {
                          onSubmit();
                        }
                      }, 200);
                    }}
                    onError={() => setErrors(e => ({ ...e, paypal: "PayPal payment failed. Please try again." }))}
                  />
                </div>
              </>
            ) : (
              <div className="bg-green-50 border border-green-200 rounded-lg px-4 py-3 text-sm text-green-700 font-medium">
                ✓ Payment of {fmt(totalNum)} approved — submitting your order…
              </div>
            )}
          </div>
        )}

        {/* Zelle instructions */}
        {state.paymentMethod === "zelle" && (
          <div className="bg-blue-50 border border-blue-200 rounded-xl p-5 space-y-3 text-sm">
            <h4 className="font-semibold text-blue-800">Zelle Payment Instructions</h4>
            <p className="text-blue-700">
              Send <strong>{fmt(baseNum)}</strong> via Zelle to:
            </p>
            <div className="bg-white border border-blue-200 rounded-lg px-4 py-3 font-mono text-blue-900 font-bold text-center">
              info@usauthentication.com
            </div>
            <p className="text-blue-600 text-xs">
              Use your order reference as the payment memo. We will confirm your order once payment is received.
            </p>
            <div className="space-y-1.5">
              <Label>Your Zelle email or phone (so we can match the payment)</Label>
              <Input
                value={state.zellePayerEmail}
                onChange={e => onChange({ zellePayerEmail: e.target.value })}
                placeholder="your@email.com or 555-123-4567"
              />
            </div>
          </div>
        )}
      </div>

      <div className="flex gap-3 pt-2">
        <button
          onClick={onBack}
          disabled={submitting}
          className="flex-1 border border-slate-300 text-slate-700 font-semibold py-3 px-6 rounded-lg hover:bg-slate-50 transition-colors disabled:opacity-50"
        >
          ← Back
        </button>

        {state.paymentMethod === "zelle" && (
          <button
            onClick={handleZelleSubmit}
            disabled={submitting}
            className="flex-1 bg-amber-600 hover:bg-amber-700 text-white font-semibold py-3 px-6 rounded-lg transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {submitting ? (
              <>
                <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"/>
                </svg>
                Submitting…
              </>
            ) : "Submit Order →"}
          </button>
        )}
      </div>
    </div>
  );
}
