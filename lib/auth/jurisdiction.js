import { Roles } from "./rbac-rls.js";

/** Statewide roles may see records belonging to every district/venue. */
export function isStatewideRole(role) {
  return role === Roles.OWNER || role === Roles.TECHNICAL_ADMIN;
}

/** Roles with operational statewide read access but no jurisdiction restriction. */
export function isUnrestrictedOperationalRole(role) {
  return isStatewideRole(role) || role === Roles.STOCK_MANAGER;
}

/**
 * Resolves the district a user may query for district-scoped datasets.
 * Returns { ok: false } when the role requires a jurisdiction that is not assigned,
 * or when the caller asks for a district outside their own jurisdiction.
 */
export function resolveDistrictScope(user, requestedDistrict = null) {
  if (!user || !user.role) return { ok: false };
  if (isUnrestrictedOperationalRole(user.role)) {
    return { ok: true, district: requestedDistrict || null };
  }
  if (user.role === Roles.DEO || user.role === Roles.AUTHORITY || user.role === Roles.BLOCK_OFFICER) {
    const own = String(user.jurisdiction?.district || "").trim();
    if (!own) return { ok: false };
    if (requestedDistrict && String(requestedDistrict).trim().toLowerCase() !== own.toLowerCase()) {
      return { ok: false };
    }
    return { ok: true, district: own };
  }
  // Roles scoped by venue or self are handled separately by their callers.
  return { ok: true, district: requestedDistrict || null };
}

/**
 * Resolves the venue a venue-scoped role (Exam Superintendent / Puja Organizer) may query.
 */
export function resolveVenueScope(user, requestedVenueId = null) {
  if (!user || !user.role) return { ok: false };
  if (isUnrestrictedOperationalRole(user.role)) {
    return { ok: true, venueId: requestedVenueId || null };
  }
  if (user.role === Roles.EXAM_SUPERINTENDENT || user.role === Roles.PUJA_ORGANIZER) {
    const own = String(user.jurisdiction?.venueId || "").trim();
    if (!own) return { ok: false };
    if (requestedVenueId && String(requestedVenueId).trim() !== own) {
      return { ok: false };
    }
    return { ok: true, venueId: own };
  }
  return { ok: true, venueId: requestedVenueId || null };
}

/** Extracts the district from a record that may store it at top-level or under jurisdiction. */
export function getRecordDistrict(record) {
  if (!record) return "";
  return String(record.district || record.jurisdiction?.district || "").trim();
}
