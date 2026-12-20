CREATE TYPE "SubscriptionStatus" AS ENUM ('PENDING_REVIEW', 'ACTIVE', 'EXPIRED', 'CANCELLED');
CREATE TYPE "SubscriptionInterval" AS ENUM ('MONTHLY', 'ANNUAL');

CREATE TABLE "SubscriptionPlan" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "code" TEXT NOT NULL,
  "name" TEXT NOT NULL,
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

INSERT INTO "SubscriptionPlan" ("id", "code", "name", "interval", "currency", "updatedAt")
VALUES
  (gen_random_uuid(), 'MONTHLY', 'Monthly', 'MONTHLY', 'UGX', CURRENT_TIMESTAMP),
  (gen_random_uuid(), 'ANNUAL', 'Annual', 'ANNUAL', 'UGX', CURRENT_TIMESTAMP);
