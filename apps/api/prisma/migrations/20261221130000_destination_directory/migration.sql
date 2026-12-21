CREATE TYPE "DestinationStatus" AS ENUM ('PENDING_REVIEW', 'APPROVED', 'REJECTED', 'HIDDEN');

CREATE TABLE "DestinationEntry" (
  "id" UUID NOT NULL,
  "section" VARCHAR(32) NOT NULL,
  "name" TEXT NOT NULL,
  "city" TEXT NOT NULL,
  "detail" TEXT NOT NULL,
  "href" TEXT NOT NULL,
  "action" TEXT NOT NULL,
  "kind" TEXT NOT NULL,
  "status" "DestinationStatus" NOT NULL DEFAULT 'PENDING_REVIEW',
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "DestinationEntry_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "DestinationEntry_section_name_key" ON "DestinationEntry"("section", "name");
CREATE INDEX "DestinationEntry_section_status_idx" ON "DestinationEntry"("section", "status");
