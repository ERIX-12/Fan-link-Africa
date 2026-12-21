CREATE TYPE "AutomationJobStatus" AS ENUM ('QUEUED', 'BLOCKED', 'RUNNING', 'SUCCEEDED', 'FAILED');
CREATE TYPE "AutomationTaskType" AS ENUM ('BUSINESS_ONBOARDING_REVIEW', 'CUSTOMER_JOURNEY_QA', 'ADMIN_REVIEW_ASSISTANCE', 'SUPPORT_RESPONSE_DRAFT');

CREATE TABLE "AutomationJob" (
  "id" UUID NOT NULL,
  "actorId" UUID NOT NULL,
  "taskType" "AutomationTaskType" NOT NULL,
  "status" "AutomationJobStatus" NOT NULL DEFAULT 'QUEUED',
  "requestMetadata" JSONB,
  "resultSummary" TEXT,
  "resultJson" JSONB,
  "failureReason" VARCHAR(500),
  "startedAt" TIMESTAMP(3),
  "finishedAt" TIMESTAMP(3),
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "AutomationJob_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "AutomationJob_status_createdAt_idx" ON "AutomationJob"("status", "createdAt");
CREATE INDEX "AutomationJob_actorId_createdAt_idx" ON "AutomationJob"("actorId", "createdAt");
ALTER TABLE "AutomationJob" ADD CONSTRAINT "AutomationJob_actorId_fkey" FOREIGN KEY ("actorId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
