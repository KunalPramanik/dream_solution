/**
 * Database Row-Level Security (RLS) Policy Compiler & Enforcement Engine
 * Implements PRD v2 §1.4, REVIEW_FIXES.md #7 and CODING_STANDARDS.md §6
 * Provides server-side & direct database RLS predicate generation,
 * ensuring complete jurisdiction isolation for DEO, Block Officer,
 * Exam Superintendent, and Puja Organizer.
 */

import { Roles, applyJurisdictionFilter } from "../auth/rbac-rls.js";

/**
 * Compiles a PostgreSQL-compatible Row-Level Security (RLS) SQL predicate clause.
 * Example for DEO: "LOWER(district) = 'purba bardhaman'"
 * Example for Block Officer: "LOWER(district) = 'purba bardhaman' AND LOWER(block) = 'kalna i'"
 */
export function compilePostgresRLSPredicate(user) {
  if (!user || !user.role) {
    return "FALSE"; // Deny-by-default for unauthenticated or malformed users
  }

  // Statewide / pan-India access for technical admin and owner
  if (user.role === Roles.OWNER || user.role === Roles.TECHNICAL_ADMIN) {
    return "TRUE";
  }

  const jurisdiction = user.jurisdiction || {};

  switch (user.role) {
    case Roles.DEO:
    case Roles.AUTHORITY: {
      const dist = String(jurisdiction.district || "")
        .trim()
        .toLowerCase()
        .replace(/'/g, "''");
      if (!dist) return "FALSE";
      return `LOWER(district) = '${dist}'`;
    }

    case Roles.BLOCK_OFFICER: {
      const dist = String(jurisdiction.district || "")
        .trim()
        .toLowerCase()
        .replace(/'/g, "''");
      const blk = String(jurisdiction.block || "")
        .trim()
        .toLowerCase()
        .replace(/'/g, "''");
      if (!dist || !blk) return "FALSE";
      return `LOWER(district) = '${dist}' AND LOWER(block) = '${blk}'`;
    }

    case Roles.EXAM_SUPERINTENDENT:
    case Roles.PUJA_ORGANIZER: {
      const vId = String(jurisdiction.venueId || "")
        .trim()
        .replace(/'/g, "''");
      if (!vId) return "FALSE";
      return `(venue_id = '${vId}' OR id = '${vId}')`;
    }

    case Roles.TECHNICIAN: {
      const uId = String(user.id || "")
        .trim()
        .replace(/'/g, "''");
      return `(assigned_technician_id = '${uId}' OR '${uId}' = ANY(assigned_workers))`;
    }

    default:
      return "FALSE";
  }
}

/**
 * Direct Database Role Query Simulator.
 * Simulates executing a SELECT query against PostgreSQL with active RLS policies enabled.
 * Returns only records matching the compiled RLS predicate; cross-boundary queries yield [].
 */
export function executeQueryWithDatabaseRLS(user, tableName, records) {
  if (!user) {
    return [];
  }

  const predicate = compilePostgresRLSPredicate(user);

  if (predicate === "FALSE") {
    return [];
  }

  if (predicate === "TRUE") {
    return [...records];
  }

  // Filter in-memory records matching the exact RLS semantics
  return applyJurisdictionFilter(user, records, tableName);
}

/**
 * Asserts that a user has jurisdiction over a specific target entity.
 * Throws 403 FORBIDDEN_JURISDICTION on any boundary breach.
 */
export function assertJurisdictionAccess(user, entity, entityName = "record") {
  if (!user || !user.role) {
    const error = new Error("Unauthenticated user cannot access jurisdiction data.");
    error.statusCode = 401;
    error.code = "UNAUTHORIZED";
    throw error;
  }

  if (user.role === Roles.OWNER || user.role === Roles.TECHNICAL_ADMIN) {
    return true;
  }

  const jurisdiction = user.jurisdiction || {};

  switch (user.role) {
    case Roles.DEO:
    case Roles.AUTHORITY: {
      const targetDist = String(entity.district || "")
        .trim()
        .toLowerCase();
      const userDist = String(jurisdiction.district || "")
        .trim()
        .toLowerCase();
      if (!targetDist || targetDist !== userDist) {
        const error = new Error(
          `Access denied. District jurisdiction is restricted to '${jurisdiction.district}', attempted access to '${entity.district || "unknown"}'.`
        );
        error.statusCode = 403;
        error.code = "FORBIDDEN_JURISDICTION";
        throw error;
      }
      return true;
    }

    case Roles.BLOCK_OFFICER: {
      const targetDist = String(entity.district || "")
        .trim()
        .toLowerCase();
      const userDist = String(jurisdiction.district || "")
        .trim()
        .toLowerCase();
      const targetBlock = String(entity.block || "")
        .trim()
        .toLowerCase();
      const userBlock = String(jurisdiction.block || "")
        .trim()
        .toLowerCase();

      if (targetDist !== userDist || targetBlock !== userBlock) {
        const error = new Error(
          `Access denied. Block Officer jurisdiction is restricted to '${jurisdiction.block}, ${jurisdiction.district}'.`
        );
        error.statusCode = 403;
        error.code = "FORBIDDEN_JURISDICTION";
        throw error;
      }
      return true;
    }

    case Roles.EXAM_SUPERINTENDENT:
    case Roles.PUJA_ORGANIZER: {
      const targetVenueId = entity.venueId || entity.id;
      if (!targetVenueId || targetVenueId !== jurisdiction.venueId) {
        const error = new Error(`Access denied. Officer is restricted to designated venue '${jurisdiction.venueId}'.`);
        error.statusCode = 403;
        error.code = "FORBIDDEN_JURISDICTION";
        throw error;
      }
      return true;
    }

    default: {
      const error = new Error("Access denied. Insufficient jurisdiction permissions.");
      error.statusCode = 403;
      error.code = "FORBIDDEN_JURISDICTION";
      throw error;
    }
  }
}
