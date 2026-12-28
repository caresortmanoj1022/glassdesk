-- AlterTable
ALTER TABLE "business_settings" ADD COLUMN     "quickbooks_client_id" TEXT,
ADD COLUMN     "quickbooks_client_secret" TEXT,
ADD COLUMN     "quickbooks_environment" TEXT NOT NULL DEFAULT 'sandbox';
