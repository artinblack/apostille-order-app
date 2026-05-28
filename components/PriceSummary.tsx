"use client";

import type { FormState } from "@/types/order";
import { PLANS, PAYPAL_FEE_RATE } from "@/lib/pricing";

interface Props {
  state: FormState;
}

export default function PriceSummary({ state }: Props) {
  const plan = state.selectedPlan ? PLANS[state.selectedPlan as keyof typeof PLANS] : null;

  const planSubtotalNum  = plan ? plan.price * state.docCount : 0;
  const addonsNum        = parseFloat(state.addonsSubtotal?.replace("$", "") || "0");
  const shippingNum      = parseFloat(state.shippingCost?.replace("$", "") || "0");
  const baseNum          = planSubtotalNum + addonsNum + shippingNum;
  const paypalFeeNum     = state.paymentMethod === "paypal" ? baseNum * PAYPAL_FEE_RATE : 0;
  const totalNum         = baseNum + paypalFeeNum;

  const fmt = (n: number) => `$${n.toFixed(2)}`;

  if (!plan) return null;

  return (
    <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 space-y-3 text-sm">
      <h3 className="font-semibold text-slate-800 text-base">Order Summary</h3>

      <div className="space-y-2 text-slate-600">
        <div className="flex justify-between">
          <span>{plan.label} × {state.docCount} doc{state.docCount > 1 ? "s" : ""}</span>
          <span className="font-medium text-slate-800">{fmt(planSubtotalNum)}</span>
        </div>

        {addonsNum > 0 && (
          <div className="flex justify-between">
            <span>Add-ons (translation / scan)</span>
            <span className="font-medium text-slate-800">{fmt(addonsNum)}</span>
          </div>
        )}

        {shippingNum > 0 && (
          <div className="flex justify-between">
            <span>Shipping ({state.returnMailingLabel || state.returnMailing})</span>
            <span className="font-medium text-slate-800">{fmt(shippingNum)}</span>
          </div>
        )}

        {paypalFeeNum > 0 && (
          <div className="flex justify-between text-slate-500">
            <span>PayPal fee (4%)</span>
            <span>{fmt(paypalFeeNum)}</span>
          </div>
        )}

        <div className="pt-2 border-t border-slate-200 flex justify-between font-bold text-amber-600 text-base">
          <span>Total</span>
          <span>{fmt(totalNum)}</span>
        </div>
      </div>

      {state.destinationCountry && (
        <div className="text-xs text-slate-500">
          Destination: <span className="font-medium">{state.destinationCountry}</span>
        </div>
      )}
    </div>
  );
}
