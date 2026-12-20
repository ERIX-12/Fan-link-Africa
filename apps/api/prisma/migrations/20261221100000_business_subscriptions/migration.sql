CREATE TYPE "SubscriptionStatus" AS ENUM ('PENDING_REVIEW', 'ACTIVE', 'EXPIRED', 'CANCELLED');
CREATE TYPE "SubscriptionInterval" AS ENUM ('MONTHLY', 'ANNUAL');
CREATE TYPE "SubscriptionTier" AS ENUM ('STARTER', 'GROWTH', 'PREMIUM');

CREATE TABLE "SubscriptionPlan" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "code" TEXT NOT NULL,
  "name" TEXT NOT NULL,
  "tier" "SubscriptionTier" NOT NULL,
  "interval" "SubscriptionInterval" NOT NULL,
  "priceMinor" BIGINT,
  "currency" CHAR(3) NOT NULL DEFAULT 'UGX',
  "isActive" BOOLEAN NOT NULL DEFAULT true,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "SubscriptionPlan_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "SubscriptionPlan_code_key" ON "SubscriptionPlan"("code");

CREATE TABLE "BusinessSubscription" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "businessId" UUID NOT NULL,
  "planId" UUID NOT NULL,
  "status" "SubscriptionStatus" NOT NULL DEFAULT 'PENDING_REVIEW',
  "startsAt" TIMESTAMP(3),
  "endsAt" TIMESTAMP(3),
  "activationNote" TEXT,
  "activatedBy" UUID,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "BusinessSubscription_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "BusinessSubscription_businessId_status_endsAt_idx" ON "BusinessSubscription"("businessId", "status", "endsAt");
CREATE INDEX "BusinessSubscription_status_createdAt_idx" ON "BusinessSubscription"("status", "createdAt");
ALTER TABLE "BusinessSubscription" ADD CONSTRAINT "BusinessSubscription_businessId_fkey" FOREIGN KEY ("businessId") REFERENCES "Business"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "BusinessSubscription" ADD CONSTRAINT "BusinessSubscription_planId_fkey" FOREIGN KEY ("planId") REFERENCES "SubscriptionPlan"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- UGX has no fractional subunit; values are whole Ugandan shillings.
INSERT INTO "SubscriptionPlan" ("id", "code", "name", "tier", "interval", "priceMinor", "currency", "updatedAt")
VALUES
  (gen_random_uuid(), 'STARTER_MONTHLY', 'Starter', 'STARTER', 'MONTHLY', 30000, 'UGX', CURRENT_TIMESTAMP),
  (gen_random_uuid(), 'STARTER_ANNUAL', 'Starter', 'STARTER', 'ANNUAL', 300000, 'UGX', CURRENT_TIMESTAMP),
  (gen_random_uuid(), 'GROWTH_MONTHLY', 'Growth', 'GROWTH', 'MONTHLY', 60000, 'UGX', CURRENT_TIMESTAMP),
  (gen_random_uuid(), 'GROWTH_ANNUAL', 'Growth', 'GROWTH', 'ANNUAL', 600000, 'UGX', CURRENT_TIMESTAMP),
  (gen_random_uuid(), 'PREMIUM_MONTHLY', 'Premium', 'PREMIUM', 'MONTHLY', 120000, 'UGX', CURRENT_TIMESTAMP),
  (gen_random_uuid(), 'PREMIUM_ANNUAL', 'Premium', 'PREMIUM', 'ANNUAL', 1200000, 'UGX', CURRENT_TIMESTAMP);
