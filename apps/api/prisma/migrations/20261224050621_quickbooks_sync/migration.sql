-- CreateEnum
CREATE TYPE "quickbooks_walk_ins" AS ENUM ('EACH', 'GROUPED');

-- CreateEnum
CREATE TYPE "quickbooks_sync_status" AS ENUM ('PENDING', 'SENT', 'FAILED', 'SKIPPED');

-- AlterTable
ALTER TABLE "business_settings" ADD COLUMN     "quickbooks_start_date" DATE,
ADD COLUMN     "quickbooks_walk_ins" "quickbooks_walk_ins" NOT NULL DEFAULT 'EACH';

-- AlterTable
ALTER TABLE "quickbooks_connections" ADD COLUMN     "income_account_id" TEXT,
ADD COLUMN     "tax_code_map" JSONB;

-- CreateTable
CREATE TABLE "quickbooks_links" (
    "id" UUID NOT NULL,
    "realm_id" TEXT NOT NULL,
    "entity_type" TEXT NOT NULL,
    "entity_id" TEXT NOT NULL,
    "qbo_id" TEXT NOT NULL,
    "sync_token" TEXT,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "quickbooks_links_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "quickbooks_syncs" (
    "id" UUID NOT NULL,
    "realm_id" TEXT NOT NULL,
    "location_id" UUID,
    "entity_type" TEXT NOT NULL,
    "entity_id" TEXT NOT NULL,
    "action" TEXT NOT NULL,
    "label" TEXT NOT NULL,
    "status" "quickbooks_sync_status" NOT NULL DEFAULT 'PENDING',
    "attempts" INTEGER NOT NULL DEFAULT 0,
    "last_error" TEXT,
    "qbo_id" TEXT,
    "warning" TEXT,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,
    "sent_at" TIMESTAMPTZ(3),

    CONSTRAINT "quickbooks_syncs_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "quickbooks_links_realm_id_entity_type_entity_id_key" ON "quickbooks_links"("realm_id", "entity_type", "entity_id");

-- CreateIndex
CREATE INDEX "quickbooks_syncs_status_created_at_idx" ON "quickbooks_syncs"("status", "created_at");

-- CreateIndex
CREATE INDEX "quickbooks_syncs_entity_type_entity_id_idx" ON "quickbooks_syncs"("entity_type", "entity_id");

-- AddForeignKey
ALTER TABLE "quickbooks_syncs" ADD CONSTRAINT "quickbooks_syncs_location_id_fkey" FOREIGN KEY ("location_id") REFERENCES "locations"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
