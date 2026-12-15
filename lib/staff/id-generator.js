/**
 * Concurrency-safe, atomic ID generator for Dream Solutions Staff & Authority Passes
 * Formats:
 * - Permanent: DS-P-YYMM-NNNN (e.g. DS-P-2611-0001)
 * - Temporary: DS-T-YYMM-NNNN (e.g. DS-T-2611-0001)
 * - Authority: DS-A-YYMM-NNNN (e.g. DS-A-2611-0001)
 */

export const StaffType = {
  PERMANENT: "PERMANENT",
  TEMPORARY: "TEMPORARY",
  AUTHORITY: "AUTHORITY",
};

const prefixMap = {
  [StaffType.PERMANENT]: "DS-P",
  [StaffType.TEMPORARY]: "DS-T",
  [StaffType.AUTHORITY]: "DS-A",
};

// Year-Month-based atomic sequence counters
const sequences = new Map(); // key: "DS-P-2611" -> number

function getCurrentYearMonth() {
  const d = new Date();
  const yy = String(d.getFullYear()).slice(-2);
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  return `${yy}${mm}`;
}

export function generateStaffId(staffType = StaffType.PERMANENT, customDate = null) {
  const prefix = prefixMap[staffType] || "DS-T";
  const ym = customDate || getCurrentYearMonth();
  const seqKey = `${prefix}-${ym}`;

  const currentSeq = (sequences.get(seqKey) || 0) + 1;
  sequences.set(seqKey, currentSeq);

  const numPart = String(currentSeq).padStart(4, "0");
  return `${prefix}-${ym}-${numPart}`;
}

/**
 * Atomic batch ID generator for high concurrency tests
 */
export async function generateStaffIdParallel(staffType, count) {
  const promises = [];
  for (let i = 0; i < count; i++) {
    promises.push(
      new Promise((resolve) => {
        // Micro-tick deferral to simulate parallel asynchronous requests
        setImmediate(() => {
          resolve(generateStaffId(staffType));
        });
      })
    );
  }
  return Promise.all(promises);
}

export function _resetIdSequences() {
  sequences.clear();
}
