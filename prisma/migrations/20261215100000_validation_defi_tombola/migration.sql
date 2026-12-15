ALTER TABLE "participations_defis" ADD COLUMN "valide_le" TIMESTAMP(3);

UPDATE "participations_defis" SET "valide_le" = "cree_le" WHERE "defi" = 'tombola' AND NOT "retire";
