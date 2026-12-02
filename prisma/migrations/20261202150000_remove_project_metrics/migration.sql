-- Migrate existing non-empty project metrics arrays into fenced ```metrics markdown blocks at the top of content
UPDATE "projects"
SET "content" = CONCAT(
  E'```metrics\n',
  (
    SELECT string_agg(
      CASE
        WHEN btrim(coalesce(elem->>'value', '')) <> '' AND btrim(coalesce(elem->>'label', '')) <> ''
          THEN btrim(elem->>'value') || ' | ' || btrim(elem->>'label')
        ELSE coalesce(NULLIF(btrim(elem->>'value'), ''), btrim(elem->>'label'))
      END,
      E'\n'
    )
    FROM jsonb_array_elements("metrics"::jsonb) AS elem
    WHERE btrim(coalesce(elem->>'value', '')) <> '' OR btrim(coalesce(elem->>'label', '')) <> ''
  ),
  E'\n```',
  CASE
    WHEN "content" IS NOT NULL AND btrim("content") <> '' THEN E'\n\n' || "content"
    ELSE ''
  END
)
WHERE "metrics" IS NOT NULL
  AND jsonb_typeof("metrics"::jsonb) = 'array'
  AND EXISTS (
    SELECT 1
    FROM jsonb_array_elements("metrics"::jsonb) AS elem
    WHERE btrim(coalesce(elem->>'value', '')) <> '' OR btrim(coalesce(elem->>'label', '')) <> ''
  );

-- DropTable/Column: remove standalone metrics column from projects
ALTER TABLE "projects" DROP COLUMN "metrics";
