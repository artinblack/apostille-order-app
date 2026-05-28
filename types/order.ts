export interface DocState {
  index: number;
  file: File | null;
  fileName: string;
  fileSize: string;
  fileType: string;
  pages: string;
  effectivePages: string;
  hasCoverPage: "yes" | "no" | "not answered";
  translate: boolean;
  translationLanguage: string;
  translationCost: string;
  scan: boolean;
  scanCost: string;
}

export interface FormState {
  // Step 1
  firstName: string;
  lastName: string;
  email: string;
  phoneCode: string;
  phoneNumber: string;
  phone: string;

  // Step 2
  selectedPlan: "economy" | "standard" | "express" | "";
  planLabel: string;
  planPrice: string;
  docCount: number;
  destinationCountry: string;

  // Step 3
  docs: DocState[];

  // Step 4
  returnName: string;
  returnCompany: string;
  returnAddress: string;
  returnCity: string;
  returnState: string;
  returnPostal: string;
  returnCountry: string;
  returnPhoneCode: string;
  returnPhoneNumber: string;
  returnPhone: string;
  shippingMethod: "fedex_us" | "fedex_intl" | "none" | "";
  returnMailing: string;
  returnMailingLabel: string;
  shippingCost: string;
  shippingSubtotal: string;
  noShipping: "yes" | "no";
  fedexSignature: "yes" | "no";

  // Step 5
  signature: string;
  signatureDate: string;
  paymentMethod: "paypal" | "zelle" | "";
  zellePayerEmail: string;

  // PayPal (filled after PayPal approval)
  paypalOrderId: string;
  paypalTransactionId: string;
  paypalPayer: string;
  paypalPayerEmail: string;
  paypalFee: string;

  // Calculated totals
  planSubtotal: string;
  planSubtotalAmount: string;
  docSubtotal: string;
  addonsSubtotal: string;
  orderBaseTotal: string;
  orderTotal: string;

  // Generated
  orderRef: string;
  submittedAt: string;
}

export const defaultDoc = (index: number): DocState => ({
  index,
  file: null,
  fileName: "",
  fileSize: "",
  fileType: "",
  pages: "",
  effectivePages: "",
  hasCoverPage: "not answered",
  translate: false,
  translationLanguage: "",
  translationCost: "",
  scan: false,
  scanCost: "",
});

export const initialFormState: FormState = {
  firstName: "",
  lastName: "",
  email: "",
  phoneCode: "",
  phoneNumber: "",
  phone: "",
  selectedPlan: "",
  planLabel: "",
  planPrice: "",
  docCount: 1,
  destinationCountry: "",
  docs: [defaultDoc(1)],
  returnName: "",
  returnCompany: "",
  returnAddress: "",
  returnCity: "",
  returnState: "",
  returnPostal: "",
  returnCountry: "",
  returnPhoneCode: "",
  returnPhoneNumber: "",
  returnPhone: "",
  shippingMethod: "",
  returnMailing: "",
  returnMailingLabel: "",
  shippingCost: "",
  shippingSubtotal: "",
  noShipping: "no",
  fedexSignature: "no",
  signature: "",
  signatureDate: "",
  paymentMethod: "",
  zellePayerEmail: "",
  paypalOrderId: "",
  paypalTransactionId: "",
  paypalPayer: "",
  paypalPayerEmail: "",
  paypalFee: "",
  planSubtotal: "",
  planSubtotalAmount: "",
  docSubtotal: "$0.00",
  addonsSubtotal: "$0.00",
  orderBaseTotal: "",
  orderTotal: "",
  orderRef: "",
  submittedAt: "",
};
