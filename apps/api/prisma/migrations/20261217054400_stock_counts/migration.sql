-- CreateEnum
CREATE TYPE "stock_count_status" AS ENUM ('OPEN', 'POSTED', 'CANCELLED');

-- AlterEnum
ALTER TYPE "stock_movement_type" ADD VALUE 'COUNT';

-- AlterTable
ALTER TABLE "stock_movements" ADD COLUMN     "count_id" UUID;

-- CreateTable
CREATE TABLE "stock_counts" (
    "id" UUID NOT NULL,
    "number" INTEGER NOT NULL,
    "location_id" UUID NOT NULL,
    "status" "stock_count_status" NOT NULL DEFAULT 'OPEN',
    "note" TEXT,
    "created_by_id" UUID NOT NULL,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,
    "posted_at" TIMESTAMPTZ(3),
    "posted_by_id" UUID,
    "cancelled_at" TIMESTAMPTZ(3),
    "cancelled_by_id" UUID,

    CONSTRAINT "stock_counts_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "stock_count_lines" (
    "count_id" UUID NOT NULL,
    "item_id" UUID NOT NULL,
    "counted" DECIMAL(10,3),
    "counted_at" TIMESTAMPTZ(3),
    "counted_by_id" UUID,
    "expected" DECIMAL(10,3),
    "difference" DECIMAL(10,3),
    "value_cents" INTEGER,

    CONSTRAINT "stock_count_lines_pkey" PRIMARY KEY ("count_id","item_id")
);

-- CreateIndex
CREATE UNIQUE INDEX "stock_counts_number_key" ON "stock_counts"("number");

-- CreateIndex
CREATE INDEX "stock_counts_location_id_status_idx" ON "stock_counts"("location_id", "status");

-- CreateIndex
CREATE INDEX "stock_movements_count_id_idx" ON "stock_movements"("count_id");

-- AddForeignKey
ALTER TABLE "stock_movements" ADD CONSTRAINT "stock_movements_count_id_fkey" FOREIGN KEY ("count_id") REFERENCES "stock_counts"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "stock_counts" ADD CONSTRAINT "stock_counts_location_id_fkey" FOREIGN KEY ("location_id") REFERENCES "locations"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "stock_count_lines" ADD CONSTRAINT "stock_count_lines_count_id_fkey" FOREIGN KEY ("count_id") REFERENCES "stock_counts"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "stock_count_lines" ADD CONSTRAINT "stock_count_lines_item_id_fkey" FOREIGN KEY ("item_id") REFERENCES "catalog_items"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- Count numbers come from the gap-free sequence, like jobs and invoices.
INSERT INTO "number_sequences" ("key", "next_value") VALUES ('stock_count', 1) ON CONFLICT ("key") DO NOTHING;
