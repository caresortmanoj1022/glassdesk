-- AlterTable
ALTER TABLE "locations" ADD COLUMN     "closes_at" TEXT NOT NULL DEFAULT '17:00',
ADD COLUMN     "open_days" INTEGER[] DEFAULT ARRAY[0, 1, 2, 3, 4, 5, 6]::INTEGER[],
ADD COLUMN     "opens_at" TEXT NOT NULL DEFAULT '08:30';
