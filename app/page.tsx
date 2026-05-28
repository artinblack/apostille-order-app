"use client";

import { useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { Progress } from "@/components/ui/progress";
import Step1Contact   from "@/components/steps/Step1Contact";
import Step2Plan      from "@/components/steps/Step2Plan";
import Step3Documents from "@/components/steps/Step3Documents";
import Step4Return    from "@/components/steps/Step4Return";
import Step5ReviewPay from "@/components/steps/Step5ReviewPay";
import { initialFormState } from "@/types/order";
import { generateOrderRef, buildFormData } from "@/lib/order";
import { PLANS, PAYPAL_FEE_RATE, fmt } from "@/lib/pricing";
import type { FormState } from "@/types/order";

const STEP_LABELS = [
  "Contact",
  "Service Plan",
  "Documents",
  "Mailing",
  "Review & Pay",
];

export default function OrderFormPage() {
  const router = useRouter();
  const [step, setStep]             = useState(1);
  const [form, setForm]             = useState<FormState>(initialFormState);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");

  const update = useCallback((updates: Partial<FormState>) => {
    setForm(prev => ({ ...prev, ...updates }));
  }, []);

  async function handleSubmit() {
    setSubmitError("");
    setSubmitting(true);

    const plan    = PLANS[form.selectedPlan as keyof typeof PLANS];
    const baseNum = (plan ? plan.price * form.docCount : 0)
      + parseFloat(form.addonsSubtotal?.replace("$", "") || "0")
      + parseFloat(form.shippingCost?.replace("$", "") || "0");
    const paypalFeeNum = form.paymentMethod === "paypal" ? baseNum * PAYPAL_FEE_RATE : 0;
    const totalNum     = baseNum + paypalFeeNum;

    const orderRef    = generateOrderRef();
    const submittedAt = new Date().toISOString();
    const sigDate     = form.signatureDate
      ? new Date(form.signatureDate).toLocaleDateString("en-US")
      : new Date().toLocaleDateString("en-US");

    const finalForm: FormState = {
      ...form,
      orderRef,
      submittedAt,
      signatureDate:  sigDate,
      orderBaseTotal: fmt(baseNum),
      paypalFee:      fmt(paypalFeeNum),
      orderTotal:     fmt(totalNum),
    };

    try {
      const fd  = buildFormData(finalForm);
      const res = await fetch("/api/run", { method: "POST", body: fd });
      if (!res.ok) throw new Error(`Server error: ${res.status}`);
      router.push(`/success?ref=${orderRef}`);
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : "Submission failed. Please try again.");
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-2xl mx-auto px-4 py-4 flex items-center justify-between">
          <div>
            <div className="font-bold text-slate-900 text-lg">US Authentication Services</div>
            <div className="text-xs text-slate-500">Apostille &amp; Document Authentication</div>
          </div>
          <div className="text-xs text-slate-400 font-medium">
            Step {step} of {STEP_LABELS.length}
          </div>
        </div>
        <div className="max-w-2xl mx-auto px-4 pb-3">
          <Progress value={(step / STEP_LABELS.length) * 100} className="h-1.5" />
          <div className="flex justify-between mt-2">
            {STEP_LABELS.map((label, i) => (
              <span
                key={label}
                className={`text-[10px] font-medium ${
                  i + 1 === step
                    ? "text-amber-600"
                    : i + 1 < step
                    ? "text-slate-400"
                    : "text-slate-300"
                }`}
              >
                {label}
              </span>
            ))}
          </div>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-4 py-8">
        {submitError && (
          <div className="mb-6 bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-3 rounded-lg">
            {submitError}
          </div>
        )}

        {step === 1 && (
          <Step1Contact
            state={form}
            onChange={update}
            onNext={() => setStep(2)}
          />
        )}
        {step === 2 && (
          <Step2Plan
            state={form}
            onChange={update}
            onNext={() => setStep(3)}
            onBack={() => setStep(1)}
          />
        )}
        {step === 3 && (
          <Step3Documents
            state={form}
            onChange={update}
            onNext={() => setStep(4)}
            onBack={() => setStep(2)}
          />
        )}
        {step === 4 && (
          <Step4Return
            state={form}
            onChange={update}
            onNext={() => setStep(5)}
            onBack={() => setStep(3)}
          />
        )}
        {step === 5 && (
          <Step5ReviewPay
            state={form}
            onChange={update}
            onSubmit={handleSubmit}
            onBack={() => setStep(4)}
            submitting={submitting}
          />
        )}
      </main>
    </div>
  );
}
