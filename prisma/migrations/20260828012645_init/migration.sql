-- CreateTable
CREATE TABLE "User" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "email" TEXT NOT NULL,
    "passwordHash" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "Consent" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "userId" TEXT NOT NULL,
    "consentVersion" TEXT NOT NULL,
    "generalConsent" BOOLEAN NOT NULL,
    "generalConsentAt" DATETIME,
    "sensitiveConsent" BOOLEAN NOT NULL,
    "sensitiveConsentAt" DATETIME,
    "publicViewConsent" BOOLEAN NOT NULL,
    "publicViewConsentAt" DATETIME,
    "isMinor" BOOLEAN NOT NULL DEFAULT false,
    "guardianName" TEXT,
    "guardianConsent" BOOLEAN NOT NULL DEFAULT false,
    "guardianConsentAt" DATETIME,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "Consent_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "MedicalProfile" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "userId" TEXT NOT NULL,
    "displayNameEnc" TEXT NOT NULL,
    "bloodTypeEnc" TEXT,
    "allergiesEnc" TEXT,
    "medicationsEnc" TEXT,
    "keyConditionsEnc" TEXT,
    "contact1NameEnc" TEXT,
    "contact1PhoneEnc" TEXT,
    "contact2NameEnc" TEXT,
    "contact2PhoneEnc" TEXT,
    "guardianContactEnc" TEXT,
    "fullHistoryEnc" TEXT,
    "doctorInfoEnc" TEXT,
    "insuranceEnc" TEXT,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "MedicalProfile_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "EmergencyCard" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "userId" TEXT NOT NULL,
    "token" TEXT NOT NULL,
    "pinHash" TEXT,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "notifyOnAccess" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "rotatedAt" DATETIME,
    CONSTRAINT "EmergencyCard_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "AccessLog" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "cardId" TEXT NOT NULL,
    "tier" INTEGER NOT NULL,
    "accessedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "ipHash" TEXT NOT NULL,
    "userAgent" TEXT,
    "notified" BOOLEAN NOT NULL DEFAULT false,
    CONSTRAINT "AccessLog_cardId_fkey" FOREIGN KEY ("cardId") REFERENCES "EmergencyCard" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

-- CreateIndex
CREATE UNIQUE INDEX "Consent_userId_key" ON "Consent"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "MedicalProfile_userId_key" ON "MedicalProfile"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "EmergencyCard_userId_key" ON "EmergencyCard"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "EmergencyCard_token_key" ON "EmergencyCard"("token");
