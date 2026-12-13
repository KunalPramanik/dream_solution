-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateEnum
CREATE TYPE "Role" AS ENUM ('OWNER', 'TECHNICAL_ADMIN', 'STOCK_MANAGER', 'DEO', 'BLOCK_OFFICER', 'EXAM_SUPERINTENDENT', 'PUJA_ORGANIZER', 'TECHNICIAN');

-- CreateEnum
CREATE TYPE "GateState" AS ENUM ('TEMP_PIN', 'PIN_CHANGED', 'PROFILE_DRAFT', 'EMAIL_VERIFIED', 'ACTIVE');

-- CreateEnum
CREATE TYPE "StaffPassType" AS ENUM ('PERMANENT', 'TEMPORARY', 'OBSERVER');

-- CreateEnum
CREATE TYPE "AssetCategory" AS ENUM ('CCTV_CAMERA', 'POWER_ADAPTER', 'ROUTER_NETWORKING', 'RECORDING_STORAGE', 'DISPLAY_TERMINAL', 'ACCESSORY');

-- CreateEnum
CREATE TYPE "AssetCondition" AS ENUM ('BRAND_NEW', 'GOOD', 'MINOR_FAULT', 'UNDER_REPAIR', 'DAMAGED_SCRAP');

-- CreateEnum
CREATE TYPE "DeploymentStatus" AS ENUM ('IN_DEPOT', 'ALLOCATED', 'INSTALLED', 'RETURNED_DEPOT', 'IN_REPAIR', 'LOST');

-- CreateEnum
CREATE TYPE "DeploymentScenario" AS ENUM ('ELECTIONS', 'BOARD_EXAMS', 'PUJA_EVENTS', 'HIGHWAY_SURVEILLANCE', 'FACTORY_COMMERCIAL', 'GOVERNMENT_FACILITY');

-- CreateTable
CREATE TABLE "User" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "email" TEXT,
    "mobile" TEXT,
    "role" "Role" NOT NULL DEFAULT 'TECHNICIAN',
    "accountState" "GateState" NOT NULL DEFAULT 'TEMP_PIN',
    "pinHash" TEXT NOT NULL,
    "salt" TEXT NOT NULL,
    "tempPin" TEXT,
    "failedLoginAttempts" INTEGER NOT NULL DEFAULT 0,
    "lockoutUntil" TIMESTAMP(3),
    "profile" JSONB,
    "jurisdictionState" TEXT NOT NULL DEFAULT 'West Bengal',
    "jurisdictionDistrict" TEXT,
    "jurisdictionBlock" TEXT,
    "jurisdictionVenueId" TEXT,
    "jurisdictionAllIndia" BOOLEAN NOT NULL DEFAULT false,
    "emailVerifiedAt" TIMESTAMP(3),
    "deviceBoundAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "DeviceSession" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "deviceId" TEXT NOT NULL,
    "userAgent" TEXT,
    "ipAddress" TEXT,
    "lastActive" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "revoked" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "DeviceSession_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PinHistoryEntry" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "salt" TEXT NOT NULL,
    "hash" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "PinHistoryEntry_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "StaffMember" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "fatherName" TEXT,
    "mobile" TEXT NOT NULL,
    "email" TEXT,
    "passType" "StaffPassType" NOT NULL DEFAULT 'TEMPORARY',
    "role" "Role" NOT NULL DEFAULT 'TECHNICIAN',
    "activeDays" INTEGER NOT NULL DEFAULT 30,
    "validUntil" TIMESTAMP(3) NOT NULL,
    "extendedCount" INTEGER NOT NULL DEFAULT 0,
    "assignedDistrict" TEXT,
    "assignedVenueId" TEXT,
    "dailyWagePaise" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "StaffMember_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "KycRecord" (
    "id" TEXT NOT NULL,
    "staffId" TEXT NOT NULL,
    "aadhaarMasked" TEXT NOT NULL,
    "aadhaarDocUrl" TEXT,
    "panNumber" TEXT,
    "photoUrl" TEXT,
    "verified" BOOLEAN NOT NULL DEFAULT false,
    "verifiedAt" TIMESTAMP(3),
    "verifiedBy" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "KycRecord_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AdvanceLedgerEntry" (
    "id" TEXT NOT NULL,
    "staffId" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "amountPaise" INTEGER NOT NULL,
    "balancePaise" INTEGER NOT NULL,
    "notes" TEXT,
    "actorId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AdvanceLedgerEntry_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Asset" (
    "id" TEXT NOT NULL,
    "serialNumber" TEXT NOT NULL,
    "barcode" TEXT NOT NULL,
    "category" "AssetCategory" NOT NULL,
    "brand" TEXT NOT NULL,
    "model" TEXT NOT NULL,
    "specs" JSONB,
    "purchaseCostPaise" INTEGER NOT NULL,
    "dailyRentalPaise" INTEGER NOT NULL,
    "warrantyExpiry" TEXT,
    "condition" "AssetCondition" NOT NULL DEFAULT 'BRAND_NEW',
    "deploymentStatus" "DeploymentStatus" NOT NULL DEFAULT 'IN_DEPOT',
    "currentVenueId" TEXT,
    "district" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Asset_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "StockMovement" (
    "id" TEXT NOT NULL,
    "assetId" TEXT NOT NULL,
    "fromStatus" TEXT NOT NULL,
    "toStatus" TEXT NOT NULL,
    "fromLocation" TEXT,
    "toLocation" TEXT,
    "actorId" TEXT NOT NULL,
    "reason" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "StockMovement_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "LossReport" (
    "id" TEXT NOT NULL,
    "assetSerial" TEXT NOT NULL,
    "category" "AssetCategory" NOT NULL,
    "costPaise" INTEGER NOT NULL,
    "venueId" TEXT,
    "responsibleStaffId" TEXT,
    "status" TEXT NOT NULL DEFAULT 'REPORTED',
    "recoveryAmountPaise" INTEGER NOT NULL DEFAULT 0,
    "reportedBy" TEXT NOT NULL,
    "approvedBy" TEXT,
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "LossReport_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Venue" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "scenario" "DeploymentScenario" NOT NULL,
    "district" TEXT NOT NULL,
    "block" TEXT,
    "subDivision" TEXT,
    "boothNo" TEXT,
    "latitude" DOUBLE PRECISION NOT NULL,
    "longitude" DOUBLE PRECISION NOT NULL,
    "geofenceRadiusMeters" INTEGER NOT NULL DEFAULT 100,
    "status" TEXT NOT NULL DEFAULT 'ACTIVE',
    "actorId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Venue_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ManifestItem" (
    "id" TEXT NOT NULL,
    "venueId" TEXT NOT NULL,
    "assetSerial" TEXT NOT NULL,
    "templateKey" TEXT,
    "status" TEXT NOT NULL DEFAULT 'ALLOCATED',
    "allocatedBy" TEXT NOT NULL,
    "installedBy" TEXT,
    "scannedCode" TEXT,
    "photoUrl" TEXT,
    "notes" TEXT,
    "installedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ManifestItem_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "GeofenceCheckIn" (
    "id" TEXT NOT NULL,
    "staffId" TEXT NOT NULL,
    "venueId" TEXT NOT NULL,
    "latitude" DOUBLE PRECISION NOT NULL,
    "longitude" DOUBLE PRECISION NOT NULL,
    "gpsAccuracyMeters" DOUBLE PRECISION NOT NULL,
    "distanceMeters" DOUBLE PRECISION NOT NULL,
    "status" TEXT NOT NULL,
    "isMock" BOOLEAN NOT NULL DEFAULT false,
    "override" BOOLEAN NOT NULL DEFAULT false,
    "overrideReason" TEXT,
    "actorRole" TEXT,
    "ipAddress" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "GeofenceCheckIn_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ShiftEvent" (
    "id" TEXT NOT NULL,
    "clientEventId" TEXT,
    "staffId" TEXT NOT NULL,
    "venueId" TEXT NOT NULL,
    "eventType" TEXT NOT NULL,
    "latitude" DOUBLE PRECISION,
    "longitude" DOUBLE PRECISION,
    "gpsAccuracyMeters" DOUBLE PRECISION,
    "offlineSynced" BOOLEAN NOT NULL DEFAULT false,
    "deviceId" TEXT,
    "notes" TEXT,
    "timestamp" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ShiftEvent_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "OnSiteFault" (
    "id" TEXT NOT NULL,
    "venueId" TEXT NOT NULL,
    "assetSerial" TEXT NOT NULL,
    "faultStatus" TEXT NOT NULL,
    "reportedBy" TEXT NOT NULL,
    "notes" TEXT,
    "photoUrl" TEXT,
    "isResolved" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "OnSiteFault_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "DispatchRequest" (
    "id" TEXT NOT NULL,
    "faultId" TEXT,
    "venueId" TEXT NOT NULL,
    "assetCategory" "AssetCategory" NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'PENDING_DISPATCH',
    "dispatchedSerial" TEXT,
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "DispatchRequest_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "InvoiceSequence" (
    "financialYear" TEXT NOT NULL,
    "currentNumber" INTEGER NOT NULL DEFAULT 0,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "InvoiceSequence_pkey" PRIMARY KEY ("financialYear")
);

-- CreateTable
CREATE TABLE "Invoice" (
    "id" TEXT NOT NULL,
    "invoiceNumber" TEXT NOT NULL,
    "financialYear" TEXT NOT NULL,
    "bookingId" TEXT,
    "clientName" TEXT NOT NULL,
    "clientGstin" TEXT,
    "clientPan" TEXT,
    "clientAddress" TEXT,
    "placeOfSupplyStateCode" TEXT NOT NULL DEFAULT '19',
    "taxableAmountPaise" INTEGER NOT NULL,
    "cgstPaise" INTEGER NOT NULL,
    "sgstPaise" INTEGER NOT NULL,
    "igstPaise" INTEGER NOT NULL,
    "totalGstPaise" INTEGER NOT NULL,
    "grossTotalPaise" INTEGER NOT NULL,
    "advanceDeductionPaise" INTEGER NOT NULL DEFAULT 0,
    "tdsDeductionPaise" INTEGER NOT NULL DEFAULT 0,
    "netPayablePaise" INTEGER NOT NULL,
    "paidAmountPaise" INTEGER NOT NULL DEFAULT 0,
    "status" TEXT NOT NULL DEFAULT 'ISSUED',
    "isGovernmentContract" BOOLEAN NOT NULL DEFAULT false,
    "isRcm" BOOLEAN NOT NULL DEFAULT false,
    "dueDate" TIMESTAMP(3) NOT NULL,
    "actorId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Invoice_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "InvoiceItem" (
    "id" TEXT NOT NULL,
    "invoiceId" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "hsnSac" TEXT NOT NULL DEFAULT '998599',
    "quantity" INTEGER NOT NULL DEFAULT 1,
    "unitRatePaise" INTEGER NOT NULL,
    "gstRatePercent" INTEGER NOT NULL DEFAULT 18,
    "taxableAmountPaise" INTEGER NOT NULL,
    "cgstPaise" INTEGER NOT NULL,
    "sgstPaise" INTEGER NOT NULL,
    "igstPaise" INTEGER NOT NULL,
    "totalAmountPaise" INTEGER NOT NULL,

    CONSTRAINT "InvoiceItem_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Payment" (
    "id" TEXT NOT NULL,
    "invoiceId" TEXT NOT NULL,
    "amountPaise" INTEGER NOT NULL,
    "paymentMethod" TEXT NOT NULL,
    "transactionRef" TEXT,
    "actorId" TEXT NOT NULL,
    "paidAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Payment_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CreditNote" (
    "id" TEXT NOT NULL,
    "invoiceNumber" TEXT NOT NULL,
    "amountPaise" INTEGER NOT NULL,
    "reason" TEXT NOT NULL,
    "actorId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "CreditNote_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Booking" (
    "id" TEXT NOT NULL,
    "clientName" TEXT NOT NULL,
    "clientMobile" TEXT NOT NULL,
    "clientEmail" TEXT,
    "eventType" TEXT NOT NULL,
    "venueDistrict" TEXT NOT NULL,
    "venueAddress" TEXT,
    "startDate" TIMESTAMP(3) NOT NULL,
    "endDate" TIMESTAMP(3) NOT NULL,
    "allocatedCameraCount" INTEGER NOT NULL DEFAULT 0,
    "packageKey" TEXT,
    "totalAmountPaise" INTEGER NOT NULL,
    "advancePaidPaise" INTEGER NOT NULL DEFAULT 0,
    "balanceAmountPaise" INTEGER NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'CONFIRMED',
    "challanNumber" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Booking_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Inquiry" (
    "id" TEXT NOT NULL,
    "clientName" TEXT NOT NULL,
    "mobile" TEXT NOT NULL,
    "email" TEXT,
    "category" TEXT NOT NULL,
    "district" TEXT,
    "details" TEXT,
    "status" TEXT NOT NULL DEFAULT 'NEW',
    "source" TEXT NOT NULL DEFAULT 'WEBSITE',
    "duplicateHash" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Inquiry_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "RateMatrixVersion" (
    "version" TEXT NOT NULL,
    "publishedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "isCurrent" BOOLEAN NOT NULL DEFAULT false,
    "rates" JSONB NOT NULL,
    "publishedBy" TEXT,

    CONSTRAINT "RateMatrixVersion_pkey" PRIMARY KEY ("version")
);

-- CreateTable
CREATE TABLE "Vendor" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "phone" TEXT NOT NULL,
    "gstin" TEXT,
    "address" TEXT,
    "rating" DOUBLE PRECISION NOT NULL DEFAULT 5.0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Vendor_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "RepairTicket" (
    "id" TEXT NOT NULL,
    "assetSerial" TEXT NOT NULL,
    "vendorId" TEXT NOT NULL,
    "faultDescription" TEXT NOT NULL,
    "estimatedCostPaise" INTEGER NOT NULL,
    "actualCostPaise" INTEGER,
    "status" TEXT NOT NULL DEFAULT 'OPEN',
    "vendorInvoiceNo" TEXT,
    "priority" TEXT NOT NULL DEFAULT 'NORMAL',
    "actorId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "RepairTicket_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PurchaseOrder" (
    "id" TEXT NOT NULL,
    "vendorId" TEXT NOT NULL,
    "items" JSONB NOT NULL,
    "totalCostPaise" INTEGER NOT NULL,
    "expectedDeliveryDate" TEXT,
    "status" TEXT NOT NULL DEFAULT 'ISSUED',
    "actorId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "PurchaseOrder_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "JobExpense" (
    "id" TEXT NOT NULL,
    "staffId" TEXT,
    "jobVenueId" TEXT,
    "bookingId" TEXT,
    "category" TEXT NOT NULL,
    "amountPaise" INTEGER NOT NULL,
    "description" TEXT,
    "receiptPhotoUrl" TEXT,
    "status" TEXT NOT NULL DEFAULT 'APPROVED',
    "actorId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "JobExpense_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PayrollRun" (
    "id" TEXT NOT NULL,
    "staffId" TEXT NOT NULL,
    "daysWorked" INTEGER NOT NULL,
    "dailyRatePaise" INTEGER NOT NULL,
    "grossEarningsPaise" INTEGER NOT NULL,
    "advanceRecoveryDeductedPaise" INTEGER NOT NULL DEFAULT 0,
    "remainingAdvancePaise" INTEGER NOT NULL DEFAULT 0,
    "netPayablePaise" INTEGER NOT NULL,
    "bonusPaise" INTEGER NOT NULL DEFAULT 0,
    "deductionsPaise" INTEGER NOT NULL DEFAULT 0,
    "notes" TEXT,
    "actorId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "PayrollRun_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AuditLogEntry" (
    "id" TEXT NOT NULL,
    "prevHash" TEXT NOT NULL,
    "hash" TEXT NOT NULL,
    "actorId" TEXT NOT NULL,
    "actorRole" TEXT NOT NULL,
    "action" TEXT NOT NULL,
    "entityType" TEXT NOT NULL,
    "entityId" TEXT,
    "payload" JSONB NOT NULL,
    "ipAddress" TEXT NOT NULL DEFAULT '127.0.0.1',
    "timestamp" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AuditLogEntry_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SystemAlert" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "message" TEXT NOT NULL,
    "severity" TEXT NOT NULL DEFAULT 'INFO',
    "type" TEXT NOT NULL,
    "metadata" JSONB,
    "seen" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "SystemAlert_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CompanyProfile" (
    "id" TEXT NOT NULL DEFAULT 'default',
    "businessName" TEXT NOT NULL DEFAULT 'M/S DREAM SOLUTIONS',
    "proprietorName" TEXT NOT NULL DEFAULT 'Gopal Chakraborty',
    "gstin" TEXT NOT NULL DEFAULT '19ABCDE1234F1Z5',
    "pan" TEXT NOT NULL DEFAULT 'ABCDE1234F',
    "registeredAddress" TEXT NOT NULL DEFAULT 'Kasthasali, Purbasthali, Purba Bardhaman, West Bengal - 713513',
    "branchOfficeAddress" TEXT NOT NULL DEFAULT 'City Center, Durgapur, Paschim Bardhaman - 713216',
    "phone" TEXT NOT NULL DEFAULT '9832000000',
    "email" TEXT NOT NULL DEFAULT 'dreamsolution97@gmail.com',
    "websiteUrl" TEXT NOT NULL DEFAULT 'https://dreamsolutions.in',
    "bankName" TEXT,
    "bankAccountNumber" TEXT,
    "bankIfsc" TEXT,
    "upiId" TEXT NOT NULL DEFAULT 'dreamsolutions@upi',
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "CompanyProfile_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SystemSetting" (
    "key" TEXT NOT NULL,
    "value" JSONB NOT NULL,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "SystemSetting_pkey" PRIMARY KEY ("key")
);

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

-- CreateIndex
CREATE UNIQUE INDEX "User_mobile_key" ON "User"("mobile");

-- CreateIndex
CREATE INDEX "User_email_idx" ON "User"("email");

-- CreateIndex
CREATE INDEX "User_mobile_idx" ON "User"("mobile");

-- CreateIndex
CREATE INDEX "User_role_idx" ON "User"("role");

-- CreateIndex
CREATE INDEX "User_jurisdictionDistrict_idx" ON "User"("jurisdictionDistrict");

-- CreateIndex
CREATE INDEX "DeviceSession_userId_idx" ON "DeviceSession"("userId");

-- CreateIndex
CREATE INDEX "DeviceSession_deviceId_idx" ON "DeviceSession"("deviceId");

-- CreateIndex
CREATE INDEX "PinHistoryEntry_userId_idx" ON "PinHistoryEntry"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "StaffMember_mobile_key" ON "StaffMember"("mobile");

-- CreateIndex
CREATE INDEX "StaffMember_mobile_idx" ON "StaffMember"("mobile");

-- CreateIndex
CREATE INDEX "StaffMember_role_idx" ON "StaffMember"("role");

-- CreateIndex
CREATE INDEX "StaffMember_assignedDistrict_idx" ON "StaffMember"("assignedDistrict");

-- CreateIndex
CREATE UNIQUE INDEX "KycRecord_staffId_key" ON "KycRecord"("staffId");

-- CreateIndex
CREATE INDEX "KycRecord_staffId_idx" ON "KycRecord"("staffId");

-- CreateIndex
CREATE INDEX "AdvanceLedgerEntry_staffId_idx" ON "AdvanceLedgerEntry"("staffId");

-- CreateIndex
CREATE INDEX "AdvanceLedgerEntry_createdAt_idx" ON "AdvanceLedgerEntry"("createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "Asset_serialNumber_key" ON "Asset"("serialNumber");

-- CreateIndex
CREATE UNIQUE INDEX "Asset_barcode_key" ON "Asset"("barcode");

-- CreateIndex
CREATE INDEX "Asset_serialNumber_idx" ON "Asset"("serialNumber");

-- CreateIndex
CREATE INDEX "Asset_barcode_idx" ON "Asset"("barcode");

-- CreateIndex
CREATE INDEX "Asset_category_idx" ON "Asset"("category");

-- CreateIndex
CREATE INDEX "Asset_deploymentStatus_idx" ON "Asset"("deploymentStatus");

-- CreateIndex
CREATE INDEX "Asset_currentVenueId_idx" ON "Asset"("currentVenueId");

-- CreateIndex
CREATE INDEX "Asset_district_idx" ON "Asset"("district");

-- CreateIndex
CREATE INDEX "StockMovement_assetId_idx" ON "StockMovement"("assetId");

-- CreateIndex
CREATE INDEX "LossReport_assetSerial_idx" ON "LossReport"("assetSerial");

-- CreateIndex
CREATE INDEX "LossReport_status_idx" ON "LossReport"("status");

-- CreateIndex
CREATE INDEX "Venue_district_idx" ON "Venue"("district");

-- CreateIndex
CREATE INDEX "Venue_scenario_idx" ON "Venue"("scenario");

-- CreateIndex
CREATE INDEX "Venue_status_idx" ON "Venue"("status");

-- CreateIndex
CREATE INDEX "ManifestItem_venueId_idx" ON "ManifestItem"("venueId");

-- CreateIndex
CREATE INDEX "ManifestItem_assetSerial_idx" ON "ManifestItem"("assetSerial");

-- CreateIndex
CREATE INDEX "ManifestItem_status_idx" ON "ManifestItem"("status");

-- CreateIndex
CREATE INDEX "GeofenceCheckIn_staffId_idx" ON "GeofenceCheckIn"("staffId");

-- CreateIndex
CREATE INDEX "GeofenceCheckIn_venueId_idx" ON "GeofenceCheckIn"("venueId");

-- CreateIndex
CREATE INDEX "GeofenceCheckIn_createdAt_idx" ON "GeofenceCheckIn"("createdAt");

-- CreateIndex
CREATE INDEX "ShiftEvent_staffId_idx" ON "ShiftEvent"("staffId");

-- CreateIndex
CREATE INDEX "ShiftEvent_venueId_idx" ON "ShiftEvent"("venueId");

-- CreateIndex
CREATE INDEX "ShiftEvent_clientEventId_idx" ON "ShiftEvent"("clientEventId");

-- CreateIndex
CREATE INDEX "OnSiteFault_venueId_idx" ON "OnSiteFault"("venueId");

-- CreateIndex
CREATE INDEX "OnSiteFault_assetSerial_idx" ON "OnSiteFault"("assetSerial");

-- CreateIndex
CREATE INDEX "DispatchRequest_venueId_idx" ON "DispatchRequest"("venueId");

-- CreateIndex
CREATE INDEX "DispatchRequest_status_idx" ON "DispatchRequest"("status");

-- CreateIndex
CREATE UNIQUE INDEX "Invoice_invoiceNumber_key" ON "Invoice"("invoiceNumber");

-- CreateIndex
CREATE INDEX "Invoice_invoiceNumber_idx" ON "Invoice"("invoiceNumber");

-- CreateIndex
CREATE INDEX "Invoice_financialYear_idx" ON "Invoice"("financialYear");

-- CreateIndex
CREATE INDEX "Invoice_status_idx" ON "Invoice"("status");

-- CreateIndex
CREATE INDEX "Invoice_dueDate_idx" ON "Invoice"("dueDate");

-- CreateIndex
CREATE INDEX "InvoiceItem_invoiceId_idx" ON "InvoiceItem"("invoiceId");

-- CreateIndex
CREATE INDEX "Payment_invoiceId_idx" ON "Payment"("invoiceId");

-- CreateIndex
CREATE INDEX "CreditNote_invoiceNumber_idx" ON "CreditNote"("invoiceNumber");

-- CreateIndex
CREATE INDEX "Booking_status_idx" ON "Booking"("status");

-- CreateIndex
CREATE INDEX "Booking_venueDistrict_idx" ON "Booking"("venueDistrict");

-- CreateIndex
CREATE INDEX "Inquiry_mobile_idx" ON "Inquiry"("mobile");

-- CreateIndex
CREATE INDEX "Inquiry_status_idx" ON "Inquiry"("status");

-- CreateIndex
CREATE INDEX "Inquiry_duplicateHash_idx" ON "Inquiry"("duplicateHash");

-- CreateIndex
CREATE INDEX "RepairTicket_assetSerial_idx" ON "RepairTicket"("assetSerial");

-- CreateIndex
CREATE INDEX "RepairTicket_vendorId_idx" ON "RepairTicket"("vendorId");

-- CreateIndex
CREATE INDEX "RepairTicket_status_idx" ON "RepairTicket"("status");

-- CreateIndex
CREATE INDEX "PurchaseOrder_vendorId_idx" ON "PurchaseOrder"("vendorId");

-- CreateIndex
CREATE INDEX "JobExpense_bookingId_idx" ON "JobExpense"("bookingId");

-- CreateIndex
CREATE INDEX "JobExpense_jobVenueId_idx" ON "JobExpense"("jobVenueId");

-- CreateIndex
CREATE INDEX "PayrollRun_staffId_idx" ON "PayrollRun"("staffId");

-- CreateIndex
CREATE INDEX "AuditLogEntry_actorId_idx" ON "AuditLogEntry"("actorId");

-- CreateIndex
CREATE INDEX "AuditLogEntry_action_idx" ON "AuditLogEntry"("action");

-- CreateIndex
CREATE INDEX "AuditLogEntry_entityType_idx" ON "AuditLogEntry"("entityType");

-- CreateIndex
CREATE INDEX "AuditLogEntry_createdAt_idx" ON "AuditLogEntry"("createdAt");

-- CreateIndex
CREATE INDEX "SystemAlert_severity_idx" ON "SystemAlert"("severity");

-- CreateIndex
CREATE INDEX "SystemAlert_seen_idx" ON "SystemAlert"("seen");

-- AddForeignKey
ALTER TABLE "DeviceSession" ADD CONSTRAINT "DeviceSession_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PinHistoryEntry" ADD CONSTRAINT "PinHistoryEntry_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "KycRecord" ADD CONSTRAINT "KycRecord_staffId_fkey" FOREIGN KEY ("staffId") REFERENCES "StaffMember"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AdvanceLedgerEntry" ADD CONSTRAINT "AdvanceLedgerEntry_staffId_fkey" FOREIGN KEY ("staffId") REFERENCES "StaffMember"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "StockMovement" ADD CONSTRAINT "StockMovement_assetId_fkey" FOREIGN KEY ("assetId") REFERENCES "Asset"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ManifestItem" ADD CONSTRAINT "ManifestItem_venueId_fkey" FOREIGN KEY ("venueId") REFERENCES "Venue"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ManifestItem" ADD CONSTRAINT "ManifestItem_assetSerial_fkey" FOREIGN KEY ("assetSerial") REFERENCES "Asset"("serialNumber") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "GeofenceCheckIn" ADD CONSTRAINT "GeofenceCheckIn_venueId_fkey" FOREIGN KEY ("venueId") REFERENCES "Venue"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ShiftEvent" ADD CONSTRAINT "ShiftEvent_staffId_fkey" FOREIGN KEY ("staffId") REFERENCES "StaffMember"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ShiftEvent" ADD CONSTRAINT "ShiftEvent_venueId_fkey" FOREIGN KEY ("venueId") REFERENCES "Venue"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "OnSiteFault" ADD CONSTRAINT "OnSiteFault_venueId_fkey" FOREIGN KEY ("venueId") REFERENCES "Venue"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "InvoiceItem" ADD CONSTRAINT "InvoiceItem_invoiceId_fkey" FOREIGN KEY ("invoiceId") REFERENCES "Invoice"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Payment" ADD CONSTRAINT "Payment_invoiceId_fkey" FOREIGN KEY ("invoiceId") REFERENCES "Invoice"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RepairTicket" ADD CONSTRAINT "RepairTicket_assetSerial_fkey" FOREIGN KEY ("assetSerial") REFERENCES "Asset"("serialNumber") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RepairTicket" ADD CONSTRAINT "RepairTicket_vendorId_fkey" FOREIGN KEY ("vendorId") REFERENCES "Vendor"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PurchaseOrder" ADD CONSTRAINT "PurchaseOrder_vendorId_fkey" FOREIGN KEY ("vendorId") REFERENCES "Vendor"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PayrollRun" ADD CONSTRAINT "PayrollRun_staffId_fkey" FOREIGN KEY ("staffId") REFERENCES "StaffMember"("id") ON DELETE CASCADE ON UPDATE CASCADE;

