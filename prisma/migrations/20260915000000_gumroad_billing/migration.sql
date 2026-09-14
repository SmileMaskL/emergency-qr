-- AlterTable
ALTER TABLE "Subscription" ALTER COLUMN "tossCustomerKey" DROP NOT NULL,
ADD COLUMN "gumroadLicenseKey" TEXT,
ADD COLUMN "lastVerifiedAt" TIMESTAMP(3);

-- CreateIndex
CREATE UNIQUE INDEX "Subscription_gumroadLicenseKey_key" ON "Subscription"("gumroadLicenseKey");
