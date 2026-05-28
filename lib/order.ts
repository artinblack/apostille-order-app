import type { FormState } from "@/types/order";

export function generateOrderRef(): string {
  const ts = Date.now().toString(36).toUpperCase();
  const rand = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `ORD-${ts}-${rand}`;
}

export function buildFormData(state: FormState): FormData {
  const fd = new FormData();

  const append = (key: string, value: string) => fd.append(key, value);

  // Identity
  append("first_name",   state.firstName);
  append("last_name",    state.lastName);
  append("email",        state.email);
  append("phone_code",   state.phoneCode);
  append("phone_number", state.phoneNumber);
  append("phone",        state.phone);
  append("order_ref",    state.orderRef);
  append("submitted_at", state.submittedAt);

  // Plan
  append("selected_plan",        state.selectedPlan);
  append("plan_label",           state.planLabel);
  append("plan_price",           state.planPrice);
  append("doc_count",            String(state.docCount));
  append("destination_country",  state.destinationCountry);
  append("plan_subtotal",        state.planSubtotal);
  append("plan_subtotal_amount", state.planSubtotalAmount);
  append("doc_subtotal",         state.docSubtotal);
  append("addons_subtotal",      state.addonsSubtotal);

  // Return address
  append("return_name",         state.returnName);
  append("return_company",      state.returnCompany);
  append("return_address",      state.returnAddress);
  append("return_city",         state.returnCity);
  append("return_state",        state.returnState);
  append("return_postal",       state.returnPostal);
  append("return_country",      state.returnCountry);
  append("return_phone_code",   state.returnPhoneCode);
  append("return_phone_number", state.returnPhoneNumber);
  append("return_phone",        state.returnPhone);

  // Shipping
  append("no_shipping",          state.noShipping);
  append("return_mailing",       state.returnMailing);
  append("return_mailing_label", state.returnMailingLabel);
  append("shipping_cost",        state.shippingCost);
  append("shipping_subtotal",    state.shippingSubtotal);
  append("fedex_signature",      state.fedexSignature);

  // Totals
  append("order_base_total", state.orderBaseTotal);
  append("order_total",      state.orderTotal);

  // Payment
  append("payment_method",        state.paymentMethod);
  append("paypal_order_id",       state.paypalOrderId);
  append("paypal_transaction_id", state.paypalTransactionId);
  append("paypal_payer",          state.paypalPayer);
  append("paypal_payer_email",    state.paypalPayerEmail);
  append("paypal_fee",            state.paypalFee);
  append("zelle_payment_to",      "");
  append("zelle_payer_email",     state.zellePayerEmail);

  // Signature
  append("signature",      state.signature);
  append("signature_date", state.signatureDate);

  // Per-document fields
  for (const doc of state.docs) {
    const i = doc.index;
    if (doc.file) {
      fd.append(`doc_${i}_file`, doc.file, doc.fileName);
    }
    append(`doc_${i}_file_name`,           doc.fileName);
    append(`doc_${i}_file_size`,           doc.fileSize);
    append(`doc_${i}_file_type`,           doc.fileType);
    append(`doc_${i}_pages`,               doc.pages);
    append(`doc_${i}_effective_pages`,     doc.effectivePages);
    append(`doc_${i}_has_cover_page`,      doc.hasCoverPage);
    append(`doc_${i}_translate`,           doc.translate ? "yes" : "no");
    append(`doc_${i}_translation_language`, doc.translationLanguage);
    append(`doc_${i}_translation_cost`,    doc.translationCost);
    append(`doc_${i}_scan`,               doc.scan ? "yes" : "no");
    append(`doc_${i}_scan_cost`,          doc.scanCost);
  }

  return fd;
}
