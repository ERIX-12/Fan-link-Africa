CREATE TYPE "PartnerCampaignStatus" AS ENUM ('DRAFT', 'SUBMITTED', 'APPROVED', 'ACTIVE', 'COMPLETED', 'REJECTED');
CREATE TABLE "PartnerCampaign" (
  "id" UUID NOT NULL,
  "userId" UUID NOT NULL,
  "name" TEXT NOT NULL,
  "objective" TEXT NOT NULL,
  "region" TEXT NOT NULL,
  "startsAt" TIMESTAMP(3),
  "endsAt" TIMESTAMP(3),
  "budgetMinor" BIGINT NOT NULL,
  "currency" CHAR(3) NOT NULL,
  "status" "PartnerCampaignStatus" NOT NULL DEFAULT 'DRAFT',
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "PartnerCampaign_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "PartnerCampaign_userId_createdAt_idx" ON "PartnerCampaign"("userId", "createdAt");
CREATE INDEX "PartnerCampaign_status_createdAt_idx" ON "PartnerCampaign"("status", "createdAt");
ALTER TABLE "PartnerCampaign" ADD CONSTRAINT "PartnerCampaign_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
