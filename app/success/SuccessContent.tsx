"use client";

import { useSearchParams } from "next/navigation";
import Link from "next/link";

export default function SuccessContent() {
  const params = useSearchParams();
  const ref    = params.get("ref") ?? "—";

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center px-4">
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 max-w-md w-full p-8 text-center space-y-5">
        <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center mx-auto text-3xl">
          ✓
        </div>
        <h1 className="text-2xl font-bold text-slate-900">Order Received!</h1>
        <p className="text-slate-500 text-sm leading-relaxed">
          Thank you for choosing US Authentication Services. Your order has been submitted
          and our team will begin processing your documents shortly.
        </p>

        <div className="bg-slate-50 border border-slate-200 rounded-xl px-6 py-4">
          <div className="text-xs text-slate-500 uppercase font-semibold tracking-wide">Order Reference</div>
          <div className="text-xl font-bold text-amber-600 mt-1 font-mono">{ref}</div>
        </div>

        <div className="text-left space-y-3 text-sm text-slate-600">
          <h3 className="font-semibold text-slate-800">What happens next?</h3>
          <div className="space-y-2">
            {[
              "You'll receive a confirmation email shortly.",
              "Our team will review your documents and verify the apostille requirements.",
              "Processing begins once payment is confirmed.",
              "We'll email you with status updates and tracking info.",
            ].map((item, i) => (
              <div key={i} className="flex gap-3 items-start">
                <span className="w-5 h-5 rounded-full bg-amber-100 text-amber-700 text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                  {i + 1}
                </span>
                <span>{item}</span>
              </div>
            ))}
          </div>
        </div>

        <p className="text-xs text-slate-400">
          Questions? Email us at{" "}
          <a href="mailto:info@usauthentication.com" className="text-amber-600 font-medium">
            info@usauthentication.com
          </a>
        </p>

        <Link
          href="/"
          className="block w-full text-center bg-slate-900 hover:bg-slate-700 text-white font-semibold py-3 px-6 rounded-lg transition-colors text-sm"
        >
          Submit Another Order
        </Link>
      </div>
    </div>
  );
}
