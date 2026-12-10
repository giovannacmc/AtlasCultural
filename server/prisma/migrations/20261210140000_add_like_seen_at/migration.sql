ALTER TABLE "ReviewLike" ADD COLUMN "seenAt" TIMESTAMP(3);

UPDATE "ReviewLike" SET "seenAt" = "createdAt";
