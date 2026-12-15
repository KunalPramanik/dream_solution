/**
 * Nightly Hash-Chained Audit Trail Integrity & Tamper Check Job
 * Implements PRD v2 §11, SPRINT.md Sprint 9 gate, and REVIEW_FIXES.md #8.
 * Automatically verifies cryptographic SHA-256 integrity from genesis to head.
 * If any row is altered or spliced, immediately flags the broken row index and
 * triggers a CRITICAL security alert to the owner.
 */

import { verifyAuditChain, getAuditChain } from "./hash-chain.js";
import { fireSecurityTamperAlert } from "../alerts/alert-center.js";

let lastVerificationReport = null;

/**
 * Runs the audit integrity verification job.
 * @param {Object} options
 * @param {boolean} options.autoAlert - If true, fires a CRITICAL security alert if tampered
 * @param {Array} options.chain - Optional custom chain for testing
 * @returns {Object} Comprehensive verification report
 */
export function runAuditTamperCheckJob({ autoAlert = true, chain = null } = {}) {
  const targetChain = chain || getAuditChain();
  const verification = verifyAuditChain(targetChain);
  const now = new Date().toISOString();

  let alertTriggered = false;
  let alertDetails = null;

  if (!verification.valid) {
    if (autoAlert) {
      alertDetails = fireSecurityTamperAlert({
        brokenIndex: verification.brokenIndex,
        reason: verification.reason,
        chainLength: targetChain.length,
      });
      alertTriggered = true;
    }

    lastVerificationReport = {
      valid: false,
      tampered: true,
      brokenIndex: verification.brokenIndex,
      reason: verification.reason,
      totalRecordsVerified: verification.brokenIndex,
      totalChainLength: targetChain.length,
      verifiedAt: now,
      alertTriggered,
      alertId: alertDetails ? alertDetails.id : null,
    };

    return lastVerificationReport;
  }

  lastVerificationReport = {
    valid: true,
    tampered: false,
    brokenIndex: null,
    reason: null,
    totalRecordsVerified: verification.count,
    totalChainLength: targetChain.length,
    verifiedAt: now,
    alertTriggered: false,
    alertId: null,
  };

  return lastVerificationReport;
}

export function getLastAuditVerificationReport() {
  return lastVerificationReport;
}

export function _resetAuditVerificationReport() {
  lastVerificationReport = null;
}
