-- AlterTable
ALTER TABLE "tags" ADD COLUMN "slug" TEXT;

-- Backfill existing tags with unique URL-safe slugs derived from name
DO $$
DECLARE
  rec RECORD;
  base_slug TEXT;
  candidate TEXT;
  suffix INT;
BEGIN
  FOR rec IN
    SELECT "id", "name"
    FROM "tags"
    WHERE "slug" IS NULL
    ORDER BY "createdAt" ASC, "id" ASC
  LOOP
    base_slug := NULLIF(
      TRIM(BOTH '-' FROM REGEXP_REPLACE(LOWER(rec."name"), '[^a-z0-9]+', '-', 'g')),
      ''
    );
    IF base_slug IS NULL THEN
      base_slug := 'tag';
    END IF;

    candidate := base_slug;
    suffix := 1;
    WHILE EXISTS (SELECT 1 FROM "tags" WHERE "slug" = candidate) LOOP
      suffix := suffix + 1;
      candidate := base_slug || '-' || suffix;
    END LOOP;

    UPDATE "tags" SET "slug" = candidate WHERE "id" = rec."id";
  END LOOP;
END $$;

-- AlterTable
ALTER TABLE "tags" ALTER COLUMN "slug" SET NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "tags_slug_key" ON "tags"("slug");
