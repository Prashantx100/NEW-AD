-- Migration: Change hoarding side from front/back/left/right to north/south/west/east
-- Run AFTER updating schema.prisma and running: npx prisma generate
-- Run: npx prisma db execute --file prisma/migrations/migrate_hoarding_side.sql
-- Or: psql -d ams -f prisma/migrations/migrate_hoarding_side.sql

-- Create new enum and migrate (PostgreSQL)
CREATE TYPE "HoardingSide_new" AS ENUM ('north', 'south', 'west', 'east');

ALTER TABLE hoarding ADD COLUMN IF NOT EXISTS side_new "HoardingSide_new";

UPDATE hoarding SET side_new = CASE side::text
    WHEN 'front' THEN 'north'::"HoardingSide_new"
    WHEN 'back' THEN 'south'::"HoardingSide_new"
    WHEN 'left' THEN 'west'::"HoardingSide_new"
    WHEN 'right' THEN 'east'::"HoardingSide_new"
    ELSE 'north'::"HoardingSide_new"
END;

ALTER TABLE hoarding DROP COLUMN side;
ALTER TABLE hoarding RENAME COLUMN side_new TO side;
ALTER TABLE hoarding ALTER COLUMN side SET NOT NULL;

DROP TYPE "HoardingSide";
ALTER TYPE "HoardingSide_new" RENAME TO "HoardingSide";
