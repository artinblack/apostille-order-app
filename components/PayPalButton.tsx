"use client";

import { PayPalButtons, PayPalScriptProvider } from "@paypal/react-paypal-js";
import { PAYPAL_FEE_RATE } from "@/lib/pricing";

interface Props {
  baseTotal: number;
  onApprove: (data: {
    orderId: string;
    transactionId: string;
    payer: string;
    payerEmail: string;
    fee: string;
  }) => void;
  onError?: (err: unknown) => void;
}

export default function PayPalButton({ baseTotal, onApprove, onError }: Props) {
  const total = baseTotal * (1 + PAYPAL_FEE_RATE);
  const clientId = process.env.NEXT_PUBLIC_PAYPAL_CLIENT_ID!;

  return (
    <PayPalScriptProvider options={{ clientId, currency: "USD" }}>
      <PayPalButtons
        style={{ layout: "vertical", color: "gold", shape: "rect", label: "pay" }}
        createOrder={(_, actions) =>
          actions.order.create({
            intent: "CAPTURE",
            purchase_units: [
              {
                amount: {
                  currency_code: "USD",
                  value: total.toFixed(2),
                },
                description: "Apostille Service Order",
              },
            ],
          })
        }
        onApprove={async (data, actions) => {
          const order = await actions.order!.capture();
          const unit = order.purchase_units?.[0];
          const capture = unit?.payments?.captures?.[0];
          const payer = order.payer;

          onApprove({
            orderId:       data.orderID,
            transactionId: capture?.id ?? "",
            payer:         `${payer?.name?.given_name ?? ""} ${payer?.name?.surname ?? ""}`.trim(),
            payerEmail:    payer?.email_address ?? "",
            fee:           `$${(total * PAYPAL_FEE_RATE / (1 + PAYPAL_FEE_RATE)).toFixed(2)}`,
          });
        }}
        onError={onError}
      />
    </PayPalScriptProvider>
  );
}
