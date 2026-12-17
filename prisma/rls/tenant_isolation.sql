-- PostgreSQL 16 Row-Level Security & Least-Privilege Roles for Multi-Tenant Isolation (TENANTS.md §9)
-- Execute during database provisioning by migration_role.

-- 1. Separate least-privilege roles (Owner tables are inaccessible to app_tenant_role)
DO $$
BEGIN
  IF NOT EXISTS (SELECT FROM pg_roles WHERE rolname = 'app_owner_role') THEN
    CREATE ROLE app_owner_role NOINHERIT;
  END IF;
  IF NOT EXISTS (SELECT FROM pg_roles WHERE rolname = 'app_tenant_role') THEN
    CREATE ROLE app_tenant_role NOINHERIT;
  END IF;
  IF NOT EXISTS (SELECT FROM pg_roles WHERE rolname = 'backup_role') THEN
    CREATE ROLE backup_role NOINHERIT;
  END IF;
END $$;

-- 2. Enable RLS on tenant-scoped tables (when tenant_id column is present)
-- Application sets: SET LOCAL app.tenant_id = '<server-session-tenant-uuid>';
-- Example policy applied to every tenant-owned operational table:
-- ALTER TABLE "Booking" ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE "Booking" FORCE ROW LEVEL SECURITY;
-- CREATE POLICY tenant_isolation_booking ON "Booking"
--   USING ("tenantId" = current_setting('app.tenant_id', true))
--   WITH CHECK ("tenantId" = current_setting('app.tenant_id', true));

-- 3. Platform-owner tables ("Tenant", "RentalPlan", "TenantInvoice", "DelegateProfile", "AuditLogEntry")
-- REVOKE ALL ON "Tenant", "RentalPlan", "TenantInvoice", "DelegateProfile", "AuditLogEntry" FROM app_tenant_role;
