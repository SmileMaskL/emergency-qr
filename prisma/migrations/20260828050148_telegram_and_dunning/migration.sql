-- AlterTable
ALTER TABLE "EmergencyCard" ADD COLUMN "telegramChatId" TEXT,
ADD COLUMN "telegramLinkCode" TEXT;

-- AlterTable
ALTER TABLE "Subscription" ADD COLUMN "failedAttempts" INTEGER NOT NULL DEFAULT 0;

-- CreateIndex
CREATE UNIQUE INDEX "EmergencyCard_telegramLinkCode_key" ON "EmergencyCard"("telegramLinkCode");
