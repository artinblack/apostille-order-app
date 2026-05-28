"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import type { FormState } from "@/types/order";
import { PLANS, PAYPAL_FEE_RATE } from "@/lib/pricing";

interface Props {
  state: FormState;
}

export default function PriceSummary({ state }: Props) {
  const plan = state.selectedPlan ? PLANS[state.selectedPlan as keyof typeof PLANS] : null;
  if (!plan) return null;

  const planSubtotalNum = plan.price * state.docCount;
  const addonsNum       = parseFloat(state.addonsSubtotal?.replace("$", "") || "0");
  const shippingNum     = parseFloat(state.shippingCost?.replace("$", "") || "0");
  const baseNum         = planSubtotalNum + addonsNum + shippingNum;
  const paypalFeeNum    = state.paymentMethod === "paypal" ? baseNum * PAYPAL_FEE_RATE : 0;
  const totalNum        = baseNum + paypalFeeNum;
  const fmt = (n: number) => `$${n.toFixed(2)}`;

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-base">Price Breakdown</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="space-y-2 text-sm">
          <div className="flex justify-between text-muted-foreground">
            <span>{plan.label} × {state.docCount} doc{state.docCount > 1 ? "s" : ""}</span>
            <span className="font-medium text-foreground">{fmt(planSubtotalNum)}</span>
          </div>

          {addonsNum > 0 && (
            <div className="flex justify-between text-muted-foreground">
              <span>Add-ons</span>
              <span className="font-medium text-foreground">{fmt(addonsNum)}</span>
            </div>
          )}

          {shippingNum > 0 && (
            <div className="flex justify-between text-muted-foreground">
              <span>Shipping</span>
              <span className="font-medium text-foreground">{fmt(shippingNum)}</span>
            </div>
          )}

          {paypalFeeNum > 0 && (
            <div className="flex justify-between text-muted-foreground">
              <span>PayPal fee (4%)</span>
              <span className="font-medium text-foreground">{fmt(paypalFeeNum)}</span>
            </div>
          )}
        </div>

        <Separator />

        <div className="flex justify-between items-center">
          <span className="font-semibold text-foreground">Total</span>
          <span className="text-xl font-bold text-amber-600">{fmt(totalNum)}</span>
        </div>

        {state.destinationCountry && (
          <p className="text-xs text-muted-foreground pt-1">
            Destination: <span className="font-medium text-foreground">{state.destinationCountry}</span>
          </p>
        )}
      </CardContent>
    </Card>
  );
}
