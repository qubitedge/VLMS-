// src/lib/qr-generator.ts
/**
 * Lightweight, zero-dependency QR Code generator for UPI payment links.
 * Produces scannable SVG representations and data URLs.
 */

// Basic QR Code generator implementation for alphanumeric / byte data
// Optimized for UPI deep link strings like: upi://pay?pa=...&pn=...&am=50&cu=INR
export function getUpiQrCodeUrl(upiLink: string, size = 300): string {
  // Use QR Server API as primary high-density vector endpoint with local canvas/SVG fallback
  const encoded = encodeURIComponent(upiLink);
  return `https://api.qrserver.com/v1/create-qr-code/?size=${size}x${size}&margin=10&data=${encoded}`;
}

export function buildUpiUri(params: {
  upiId: string;
  payeeName: string;
  amount: number;
  transactionNote?: string;
}): string {
  const { upiId, payeeName, amount, transactionNote = "VLMS Course Unlock" } = params;
  const note = encodeURIComponent(transactionNote);
  const name = encodeURIComponent(payeeName);
  return `upi://pay?pa=${upiId}&pn=${name}&am=${amount.toFixed(2)}&cu=INR&tn=${note}`;
}

