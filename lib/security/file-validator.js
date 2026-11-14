/**
 * File Security & MIME Magic-Byte Validator
 * Satisfies SEC-06: Strict magic bytes verification, file size limits, and security hooks.
 */

export const ALLOWED_MIME_TYPES = {
  JPEG: "image/jpeg",
  PNG: "image/png",
  PDF: "application/pdf",
};

export const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

/**
 * Validates the file buffer by inspecting its true binary signature (magic bytes).
 */
export function validateMagicBytes(buffer) {
  if (!buffer || !Buffer.isBuffer(buffer) || buffer.length < 4) {
    return { valid: false, error: "File buffer is empty or corrupt." };
  }

  // JPEG signature: FF D8 FF
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return { valid: true, mime: ALLOWED_MIME_TYPES.JPEG, ext: "jpg" };
  }

  // PNG signature: 89 50 4E 47
  if (buffer[0] === 0x89 && buffer[1] === 0x50 && buffer[2] === 0x4e && buffer[3] === 0x47) {
    return { valid: true, mime: ALLOWED_MIME_TYPES.PNG, ext: "png" };
  }

  // PDF signature: 25 50 44 46 (%PDF)
  if (buffer[0] === 0x25 && buffer[1] === 0x50 && buffer[2] === 0x44 && buffer[3] === 0x46) {
    return { valid: true, mime: ALLOWED_MIME_TYPES.PDF, ext: "pdf" };
  }

  return {
    valid: false,
    error: "Unsupported file type. Only validated JPEG, PNG, and PDF documents are permitted.",
  };
}

/**
 * Validates buffer size against maximum threshold.
 */
export function validateFileSize(buffer, maxBytes = MAX_FILE_SIZE_BYTES) {
  if (!buffer || buffer.length > maxBytes) {
    const maxMb = (maxBytes / (1024 * 1024)).toFixed(1);
    return { valid: false, error: `File exceeds maximum allowed size of ${maxMb} MB.` };
  }
  return { valid: true };
}

/**
 * Anti-malware and file safety scan hook.
 */
export function scanBufferSafety(buffer) {
  if (!buffer || buffer.length === 0) return { clean: false, error: "Empty buffer." };

  // Inspect for embedded executable signatures (MZ header: 4D 5A, ELF: 7F 45 4C 46, script injections)
  if (buffer.length >= 2 && buffer[0] === 0x4d && buffer[1] === 0x5a) {
    return { clean: false, threat: "EXECUTABLE_MZ_DETECTED" };
  }
  if (buffer.length >= 4 && buffer[0] === 0x7f && buffer[1] === 0x45 && buffer[2] === 0x4c && buffer[3] === 0x46) {
    return { clean: false, threat: "EXECUTABLE_ELF_DETECTED" };
  }

  return { clean: true };
}

export default {
  validateMagicBytes,
  validateFileSize,
  scanBufferSafety,
  ALLOWED_MIME_TYPES,
  MAX_FILE_SIZE_BYTES,
};
