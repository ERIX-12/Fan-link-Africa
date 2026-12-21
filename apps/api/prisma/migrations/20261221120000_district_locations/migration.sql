-- Add administrative districts and associate towns/cities with their district.
CREATE TABLE "District" (
    "id" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "region" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "District_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "District_name_key" ON "District"("name");

ALTER TABLE "City" ADD COLUMN "districtId" UUID;

ALTER TABLE "City" ADD CONSTRAINT "City_districtId_fkey"
FOREIGN KEY ("districtId") REFERENCES "District"("id") ON DELETE SET NULL ON UPDATE CASCADE;
