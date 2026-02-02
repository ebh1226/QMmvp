-- CreateTable
CREATE TABLE "User" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "email" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "lastLoginAt" DATETIME
);

-- CreateTable
CREATE TABLE "Project" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "userId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "brandName" TEXT NOT NULL,
    "brandCategory" TEXT NOT NULL,
    "productTypes" TEXT NOT NULL,
    "priceRangeMin" INTEGER,
    "priceRangeMax" INTEGER,
    "priceRangeTier" TEXT,
    "distributionPref" TEXT NOT NULL,
    "geography" TEXT NOT NULL,
    "keywords" TEXT,
    "constraints" TEXT,
    "excludeList" TEXT,
    "status" TEXT NOT NULL DEFAULT 'draft',
    "feedbackRating" INTEGER,
    "feedbackNotes" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "Project_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Candidate" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "projectId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "website" TEXT,
    "description" TEXT,
    "location" TEXT,
    "roughSize" TEXT,
    "provenance" TEXT NOT NULL,
    "sourceNotes" TEXT,
    "evidenceUrls" TEXT,
    "evidenceSummary" TEXT,
    "isMisfit" BOOLEAN NOT NULL DEFAULT false,
    "misfitReason" TEXT,
    "status" TEXT NOT NULL DEFAULT 'pending',
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "Candidate_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "Project" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "ScoreCard" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "candidateId" TEXT NOT NULL,
    "categoryFitScore" INTEGER NOT NULL,
    "distributionAlignScore" INTEGER NOT NULL,
    "licensingActivityScore" INTEGER NOT NULL,
    "scaleAppropriatenessScore" INTEGER NOT NULL,
    "qualityReputationScore" INTEGER NOT NULL,
    "geographicCoverageScore" INTEGER NOT NULL,
    "recentMomentumScore" INTEGER NOT NULL,
    "manufacturingCapScore" INTEGER NOT NULL,
    "weightsSnapshot" TEXT NOT NULL,
    "totalScore" REAL NOT NULL,
    "tier" TEXT NOT NULL,
    "confidence" TEXT NOT NULL,
    "rationaleBullets" TEXT NOT NULL,
    "proofPoints" TEXT,
    "flags" TEXT,
    "nextStepSuggestion" TEXT,
    "disqualified" BOOLEAN NOT NULL DEFAULT false,
    "disqualifyReasons" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "ScoreCard_candidateId_fkey" FOREIGN KEY ("candidateId") REFERENCES "Candidate" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "OutreachDraft" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "candidateId" TEXT NOT NULL,
    "subject" TEXT NOT NULL,
    "body" TEXT NOT NULL,
    "tonePreset" TEXT NOT NULL,
    "placeholders" TEXT,
    "status" TEXT NOT NULL DEFAULT 'draft',
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "OutreachDraft_candidateId_fkey" FOREIGN KEY ("candidateId") REFERENCES "Candidate" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "OutcomeEvent" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "candidateId" TEXT NOT NULL,
    "eventType" TEXT NOT NULL,
    "notes" TEXT,
    "occurredAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "OutcomeEvent_candidateId_fkey" FOREIGN KEY ("candidateId") REFERENCES "Candidate" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "ModelRunLog" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "projectId" TEXT,
    "promptName" TEXT NOT NULL,
    "modelProvider" TEXT NOT NULL,
    "modelId" TEXT NOT NULL,
    "success" BOOLEAN NOT NULL,
    "errorMessage" TEXT,
    "inputTokens" INTEGER,
    "outputTokens" INTEGER,
    "totalTokens" INTEGER,
    "durationMs" INTEGER,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "ModelRunLog_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "Project" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

-- CreateIndex
CREATE INDEX "Project_userId_idx" ON "Project"("userId");

-- CreateIndex
CREATE INDEX "Project_status_idx" ON "Project"("status");

-- CreateIndex
CREATE INDEX "Candidate_projectId_idx" ON "Candidate"("projectId");

-- CreateIndex
CREATE INDEX "Candidate_status_idx" ON "Candidate"("status");

-- CreateIndex
CREATE UNIQUE INDEX "Candidate_projectId_name_key" ON "Candidate"("projectId", "name");

-- CreateIndex
CREATE UNIQUE INDEX "ScoreCard_candidateId_key" ON "ScoreCard"("candidateId");

-- CreateIndex
CREATE INDEX "ScoreCard_tier_idx" ON "ScoreCard"("tier");

-- CreateIndex
CREATE INDEX "ScoreCard_totalScore_idx" ON "ScoreCard"("totalScore");

-- CreateIndex
CREATE UNIQUE INDEX "OutreachDraft_candidateId_key" ON "OutreachDraft"("candidateId");

-- CreateIndex
CREATE INDEX "OutcomeEvent_candidateId_idx" ON "OutcomeEvent"("candidateId");

-- CreateIndex
CREATE INDEX "OutcomeEvent_eventType_idx" ON "OutcomeEvent"("eventType");

-- CreateIndex
CREATE INDEX "ModelRunLog_projectId_idx" ON "ModelRunLog"("projectId");

-- CreateIndex
CREATE INDEX "ModelRunLog_promptName_idx" ON "ModelRunLog"("promptName");

-- CreateIndex
CREATE INDEX "ModelRunLog_createdAt_idx" ON "ModelRunLog"("createdAt");
