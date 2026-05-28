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

const STEPS = [
  { label: "Contact",      short: "1" },
  { label: "Service Plan", short: "2" },
  { label: "Documents",    short: "3" },
  { label: "Mailing",      short: "4" },
  { label: "Review & Pay", short: "5" },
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

  const pct = Math.round((step / STEPS.length) * 100);

  return (
    <div className="min-h-screen bg-background">
      {/* Top header bar */}
      <div className="bg-slate-900 text-white">
        <div className="max-w-2xl mx-auto px-4 py-4 flex items-center gap-3">
          {/* Logo mark */}
          <div className="w-8 h-8 rounded bg-amber-500 flex items-center justify-center shrink-0">
            <svg viewBox="0 0 24 24" fill="none" className="w-5 h-5 text-white" stroke="currentColor" strokeWidth={2}>
              <path d="M9 12h6M9 16h6M9 8h6M5 4h14a1 1 0 011 1v14a1 1 0 01-1 1H5a1 1 0 01-1-1V5a1 1 0 011-1z" strokeLinecap="round"/>
            </svg>
          </div>
          <div>
            <p className="font-semibold text-sm leading-tight">US Authentication Services</p>
            <p className="text-slate-400 text-xs">Apostille &amp; Document Certification</p>
          </div>
          <div className="ml-auto text-right">
            <p className="text-xs text-slate-400">Secure SSL</p>
            <p className="text-xs font-medium text-amber-400">🔒 Encrypted</p>
          </div>
        </div>
      </div>

      {/* Progress section */}
      <div className="bg-white border-b sticky top-0 z-10 shadow-sm">
        <div className="max-w-2xl mx-auto px-4 py-3">
          <div className="flex items-center justify-between mb-2.5">
            <p className="text-xs font-medium text-muted-foreground">
              Step <span className="text-foreground font-semibold">{step}</span> of {STEPS.length}
            </p>
            <p className="text-xs font-semibold text-amber-600">{STEPS[step - 1].label}</p>
          </div>
          <Progress value={pct} className="h-1.5" />
          {/* Step dots */}
          <div className="flex justify-between mt-2.5">
            {STEPS.map((s, i) => {
              const done    = i + 1 < step;
              const current = i + 1 === step;
              return (
                <div key={s.label} className="flex flex-col items-center gap-1">
                  <div className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold transition-colors ${
                    done    ? "bg-amber-600 text-white"
                    : current ? "bg-amber-100 text-amber-700 ring-2 ring-amber-500"
                    : "bg-muted text-muted-foreground"
                  }`}>
                    {done ? "✓" : s.short}
                  </div>
                  <span className={`text-[9px] font-medium hidden sm:block ${current ? "text-amber-600" : "text-muted-foreground"}`}>
                    {s.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Form content */}
      <main className="max-w-2xl mx-auto px-4 py-8 pb-16">
        {submitError && (
          <div className="mb-6 rounded-lg border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive">
            {submitError}
          </div>
        )}

        {step === 1 && <Step1Contact   state={form} onChange={update} onNext={() => setStep(2)} />}
        {step === 2 && <Step2Plan      state={form} onChange={update} onNext={() => setStep(3)} onBack={() => setStep(1)} />}
        {step === 3 && <Step3Documents state={form} onChange={update} onNext={() => setStep(4)} onBack={() => setStep(2)} />}
        {step === 4 && <Step4Return    state={form} onChange={update} onNext={() => setStep(5)} onBack={() => setStep(3)} />}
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

      {/* Footer */}
      <div className="border-t bg-muted/30 py-4 text-center text-xs text-muted-foreground">
        © US Authentication Services · <a href="mailto:info@usauthentication.com" className="hover:text-foreground transition-colors">info@usauthentication.com</a>
      </div>
    </div>
  );
}
