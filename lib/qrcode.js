import QRCode from "qrcode";

/**
 * Standard ISO/IEC 18004 QR Code Generation Engine (HARD-07)
 * Uses official 'qrcode' package with Level-M error correction.
 */

export async function generateQRCodeSvg(text, options = {}) {
  const defaultOptions = {
    type: "svg",
    errorCorrectionLevel: "M",
    margin: 2,
    color: {
      dark: "#0F172A",
      light: "#FFFFFF",
    },
    ...options,
  };
  return await QRCode.toString(text, defaultOptions);
}

export async function generateQRCodeDataUrl(text, options = {}) {
  const defaultOptions = {
    errorCorrectionLevel: "M",
    margin: 2,
    color: {
      dark: "#0F172A",
      light: "#FFFFFF",
    },
    ...options,
  };
  return await QRCode.toDataURL(text, defaultOptions);
}

export function generateQRCodeMatrix(text, options = {}) {
  const qr = QRCode.create(text, {
    errorCorrectionLevel: "M",
    ...options,
  });

  const size = qr.modules.size;
  const matrix = [];
  for (let y = 0; y < size; y++) {
    const row = [];
    for (let x = 0; x < size; x++) {
      row.push(Boolean(qr.modules.get(x, y)));
    }
    matrix.push(row);
  }

  return {
    version: qr.version,
    size,
    matrix,
  };
}

// Backward-compatible synchronous-like fallback returning clean SVG string representation
export function createQRCode(text) {
  const qr = QRCode.create(text, { errorCorrectionLevel: "M" });
  const size = qr.modules.size;
  const rects = [];

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      if (qr.modules.get(x, y)) {
        rects.push(`<rect x="${x}" y="${y}" width="1" height="1" fill="#0F172A"/>`);
      }
    }
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}" width="100%" height="100%" shape-rendering="crispEdges"><rect width="${size}" height="${size}" fill="#FFFFFF"/>${rects.join("")}</svg>`;
}

export const generateQRCodeSVG = generateQRCodeSvg;
export const generateQRCodeDataURL = generateQRCodeDataUrl;

export default {
  generateQRCodeSvg,
  generateQRCodeDataUrl,
  generateQRCodeSVG,
  generateQRCodeDataURL,
  generateQRCodeMatrix,
  createQRCode,
};
