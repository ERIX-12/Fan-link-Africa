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

-- Populate district records and attach the existing/new Uganda locations.
INSERT INTO "District" ("id", "name", "region", "createdAt", "updatedAt") VALUES
('d1000000-0000-4000-8000-000000000001', 'Kampala', 'Central Uganda', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
('d1000000-0000-4000-8000-000000000002', 'Hoima', 'Western Uganda', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
('d1000000-0000-4000-8000-000000000003', 'Kyenjojo', 'Western Uganda', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
('d1000000-0000-4000-8000-000000000004', 'Kasese', 'Western Uganda', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
('d1000000-0000-4000-8000-000000000005', 'Kabale', 'Southwestern Uganda', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
('d1000000-0000-4000-8000-000000000006', 'Fort Portal City', 'Western Uganda', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
('d1000000-0000-4000-8000-000000000007', 'Bundibugyo', 'Western Uganda', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
('d1000000-0000-4000-8000-000000000008', 'Mbarara City', 'Western Uganda', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
('d1000000-0000-4000-8000-000000000009', 'Nairobi', 'Kenya', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
('d1000000-0000-4000-8000-000000000010', 'Dar es Salaam', 'Tanzania', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
('d1000000-0000-4000-8000-000000000011', 'Arusha', 'Tanzania', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
('d1000000-0000-4000-8000-000000000012', 'Zanzibar', 'Tanzania', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
ON CONFLICT ("name") DO NOTHING;

INSERT INTO "City" ("id", "countryId", "name", "timezone", "districtId")
SELECT v.city_id::uuid, c."id", v.city_name, v.timezone, d."id"
FROM (VALUES
('c1000000-0000-4000-8000-000000000001','Kampala','Africa/Kampala','Kampala'),
('c1000000-0000-4000-8000-000000000002','Hoima','Africa/Kampala','Hoima'),
('c1000000-0000-4000-8000-000000000003','Kyenjojo','Africa/Kampala','Kyenjojo'),
('c1000000-0000-4000-8000-000000000004','Kasese','Africa/Kampala','Kasese'),
('c1000000-0000-4000-8000-000000000005','Kabale','Africa/Kampala','Kabale'),
('c1000000-0000-4000-8000-000000000006','Fort Portal','Africa/Kampala','Fort Portal City'),
('c1000000-0000-4000-8000-000000000007','Bundibugyo','Africa/Kampala','Bundibugyo'),
('c1000000-0000-4000-8000-000000000008','Mbarara','Africa/Kampala','Mbarara City')
) AS v(city_id, city_name, timezone, district_name)
JOIN "Country" c ON c."iso2" = 'UG'
JOIN "District" d ON d."name" = v.district_name
ON CONFLICT ("countryId", "name") DO UPDATE SET "districtId" = EXCLUDED."districtId", "timezone" = EXCLUDED."timezone";

-- Correct the applicant's recorded location as requested: Asaba Classic Suppermarket is in Kyenjojo.
UPDATE "Business" b
SET "cityId" = c."id", "updatedAt" = CURRENT_TIMESTAMP
FROM "City" c
JOIN "Country" co ON co."id" = c."countryId"
WHERE b."displayName" ILIKE 'Asaba classic Suppermarket'
  AND c."name" = 'Kyenjojo'
  AND co."iso2" = 'UG';
