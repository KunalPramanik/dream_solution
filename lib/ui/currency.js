// Format integer paise into Indian currency string: 12345678 -> ₹1,23,456.78
export function formatPaiseToInr(paise = 0, showSymbol = true) {
  const rupees = paise / 100;
  const formatted = new Intl.NumberFormat("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(rupees);
  return showSymbol ? `₹${formatted}` : formatted;
}

export function parseInrToPaise(rupeeString = "0") {
  const clean = String(rupeeString).replace(/[^0-9.]/g, "");
  const num = parseFloat(clean);
  return isNaN(num) ? 0 : Math.round(num * 100);
}
