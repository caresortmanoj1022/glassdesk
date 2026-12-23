-- CreateEnum
CREATE TYPE "quickbooks_mode" AS ENUM ('ONE_COMPANY', 'PER_LOCATION');

-- CreateEnum
CREATE TYPE "quickbooks_connection_status" AS ENUM ('CONNECTED', 'NEEDS_RECONNECT');

-- AlterTable
ALTER TABLE "business_settings" ADD COLUMN     "quickbooks_mode" "quickbooks_mode" NOT NULL DEFAULT 'ONE_COMPANY';

-- AlterTable
ALTER TABLE "locations" ADD COLUMN     "quickbooks_location_id" TEXT,
ADD COLUMN     "quickbooks_location_name" TEXT;

-- CreateTable
CREATE TABLE "quickbooks_connections" (
    "id" UUID NOT NULL,
    "scope" TEXT NOT NULL,
    "location_id" UUID,
    "realm_id" TEXT NOT NULL,
    "company_name" TEXT,
    "environment" TEXT NOT NULL,
    "access_token" TEXT NOT NULL,
    "refresh_token" TEXT NOT NULL,
    "access_token_expires_at" TIMESTAMPTZ(3) NOT NULL,
    "refresh_token_expires_at" TIMESTAMPTZ(3) NOT NULL,
    "status" "quickbooks_connection_status" NOT NULL DEFAULT 'CONNECTED',
    "last_error" TEXT,
    "connected_by_id" UUID NOT NULL,
    "connected_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "quickbooks_connections_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "quickbooks_connections_scope_key" ON "quickbooks_connections"("scope");

-- CreateIndex
CREATE UNIQUE INDEX "quickbooks_connections_location_id_key" ON "quickbooks_connections"("location_id");

-- CreateIndex
CREATE UNIQUE INDEX "quickbooks_connections_realm_id_key" ON "quickbooks_connections"("realm_id");

-- AddForeignKey
ALTER TABLE "quickbooks_connections" ADD CONSTRAINT "quickbooks_connections_location_id_fkey" FOREIGN KEY ("location_id") REFERENCES "locations"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
