-- Add MongoDB GridFS file reference
ALTER TABLE "assets" ADD COLUMN "mongo_file_id" TEXT NOT NULL DEFAULT '';
ALTER TABLE "assets" ALTER COLUMN "mongo_file_id" DROP DEFAULT;
