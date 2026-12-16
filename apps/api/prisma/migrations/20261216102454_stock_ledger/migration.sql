-- CreateEnum
CREATE TYPE "stock_movement_type" AS ENUM ('ADJUSTMENT', 'JOB');

-- CreateTable
CREATE TABLE "stock_movements" (
    "id" UUID NOT NULL,
    "location_id" UUID NOT NULL,
    "item_id" UUID NOT NULL,
    "type" "stock_movement_type" NOT NULL,
    "quantity" DECIMAL(10,3) NOT NULL,
    "value_cents" INTEGER NOT NULL,
    "reason" TEXT,
    "note" TEXT,
    "job_id" UUID,
    "created_by_id" UUID NOT NULL,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "stock_movements_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "stock_settings" (
    "location_id" UUID NOT NULL,
    "item_id" UUID NOT NULL,
    "min_quantity" DECIMAL(10,3) NOT NULL DEFAULT 0,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "stock_settings_pkey" PRIMARY KEY ("location_id","item_id")
);

-- CreateIndex
CREATE INDEX "stock_movements_location_id_item_id_created_at_idx" ON "stock_movements"("location_id", "item_id", "created_at");

-- CreateIndex
CREATE INDEX "stock_movements_job_id_idx" ON "stock_movements"("job_id");

-- AddForeignKey
ALTER TABLE "stock_movements" ADD CONSTRAINT "stock_movements_location_id_fkey" FOREIGN KEY ("location_id") REFERENCES "locations"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "stock_movements" ADD CONSTRAINT "stock_movements_item_id_fkey" FOREIGN KEY ("item_id") REFERENCES "catalog_items"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "stock_movements" ADD CONSTRAINT "stock_movements_job_id_fkey" FOREIGN KEY ("job_id") REFERENCES "jobs"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "stock_settings" ADD CONSTRAINT "stock_settings_location_id_fkey" FOREIGN KEY ("location_id") REFERENCES "locations"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "stock_settings" ADD CONSTRAINT "stock_settings_item_id_fkey" FOREIGN KEY ("item_id") REFERENCES "catalog_items"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
