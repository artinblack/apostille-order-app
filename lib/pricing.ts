export const PLANS = {
  economy:  { label: "Economy",  price: 69,  turnaround: "5+ weeks" },
  standard: { label: "Standard", price: 89,  turnaround: "12–14 days" },
  express:  { label: "Express",  price: 109, turnaround: "8–9 days" },
} as const;

export const SHIPPING = {
  fedex_us:   { label: "FedEx US Domestic",   labelShort: "FEDEX US Domestic",   cost: 25 },
  fedex_intl: { label: "FedEx International", labelShort: "FedEx International", cost: 45 },
  none:       { label: "No shipment required", labelShort: "No shipment",         cost: 0  },
} as const;

// Confirm these with business before go-live
export const TRANSLATION_COST_PER_PAGE = 12;
export const SCAN_COST_PER_DOC = 15;
export const PAYPAL_FEE_RATE = 0.04;

export function fmt(amount: number): string {
  return `$${amount.toFixed(2)}`;
}

export function calcTotals(
  selectedPlan: string,
  docCount: number,
  addonsSubtotalNum: number,
  shippingCostNum: number,
  paymentMethod: string
) {
  const plan = PLANS[selectedPlan as keyof typeof PLANS];
  if (!plan) return null;

  const planSubtotalNum = plan.price * docCount;
  const orderBaseNum = planSubtotalNum + addonsSubtotalNum + shippingCostNum;
  const paypalFeeNum = paymentMethod === "paypal" ? orderBaseNum * PAYPAL_FEE_RATE : 0;
  const orderTotalNum = orderBaseNum + paypalFeeNum;

  return {
    planSubtotal:       `${docCount} × ${fmt(plan.price)}`,
    planSubtotalAmount: fmt(planSubtotalNum),
    orderBaseTotal:     fmt(orderBaseNum),
    paypalFee:          fmt(paypalFeeNum),
    orderTotal:         fmt(orderTotalNum),
  };
}

export const LANGUAGES = [
  "Spanish", "French", "German", "Italian", "Portuguese", "Chinese (Simplified)",
  "Chinese (Traditional)", "Japanese", "Korean", "Arabic", "Russian", "Dutch",
  "Swedish", "Norwegian", "Danish", "Finnish", "Polish", "Czech", "Hungarian",
  "Romanian", "Bulgarian", "Croatian", "Greek", "Turkish", "Hebrew", "Hindi",
  "Bengali", "Urdu", "Persian", "Swahili", "Vietnamese", "Thai", "Indonesian",
  "Malay", "Tagalog", "Ukrainian", "Slovak", "Slovenian", "Estonian", "Latvian",
  "Lithuanian", "Serbian", "Bosnian", "Macedonian", "Albanian", "Catalan",
];

export const COUNTRIES = [
  "Afghanistan","Albania","Algeria","Andorra","Angola","Antigua and Barbuda","Argentina",
  "Armenia","Australia","Austria","Azerbaijan","Bahamas","Bahrain","Bangladesh","Barbados",
  "Belarus","Belgium","Belize","Benin","Bhutan","Bolivia","Bosnia and Herzegovina",
  "Botswana","Brazil","Brunei","Bulgaria","Burkina Faso","Burundi","Cabo Verde",
  "Cambodia","Cameroon","Canada","Central African Republic","Chad","Chile","China",
  "Colombia","Comoros","Congo","Costa Rica","Croatia","Cuba","Cyprus","Czech Republic",
  "Denmark","Djibouti","Dominica","Dominican Republic","Ecuador","Egypt","El Salvador",
  "Equatorial Guinea","Eritrea","Estonia","Eswatini","Ethiopia","Fiji","Finland",
  "France","Gabon","Gambia","Georgia","Germany","Ghana","Greece","Grenada","Guatemala",
  "Guinea","Guinea-Bissau","Guyana","Haiti","Honduras","Hungary","Iceland","India",
  "Indonesia","Iran","Iraq","Ireland","Israel","Italy","Jamaica","Japan","Jordan",
  "Kazakhstan","Kenya","Kiribati","Kuwait","Kyrgyzstan","Laos","Latvia","Lebanon",
  "Lesotho","Liberia","Libya","Liechtenstein","Lithuania","Luxembourg","Madagascar",
  "Malawi","Malaysia","Maldives","Mali","Malta","Marshall Islands","Mauritania",
  "Mauritius","Mexico","Micronesia","Moldova","Monaco","Mongolia","Montenegro",
  "Morocco","Mozambique","Myanmar","Namibia","Nauru","Nepal","Netherlands",
  "New Zealand","Nicaragua","Niger","Nigeria","North Korea","North Macedonia",
  "Norway","Oman","Pakistan","Palau","Palestine","Panama","Papua New Guinea",
  "Paraguay","Peru","Philippines","Poland","Portugal","Qatar","Romania","Russia",
  "Rwanda","Saint Kitts and Nevis","Saint Lucia","Saint Vincent and the Grenadines",
  "Samoa","San Marino","Sao Tome and Principe","Saudi Arabia","Senegal","Serbia",
  "Seychelles","Sierra Leone","Singapore","Slovakia","Slovenia","Solomon Islands",
  "Somalia","South Africa","South Korea","South Sudan","Spain","Sri Lanka","Sudan",
  "Suriname","Sweden","Switzerland","Syria","Taiwan","Tajikistan","Tanzania",
  "Thailand","Timor-Leste","Togo","Tonga","Trinidad and Tobago","Tunisia","Turkey",
  "Turkmenistan","Tuvalu","Uganda","Ukraine","United Arab Emirates","United Kingdom",
  "United States","Uruguay","Uzbekistan","Vanuatu","Vatican City","Venezuela",
  "Vietnam","Yemen","Zambia","Zimbabwe",
];
