-- CreateTable
CREATE TABLE "ContentUsage" (
    "id" TEXT NOT NULL,
    "timesUsed" INTEGER NOT NULL DEFAULT 0,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ContentUsage_pkey" PRIMARY KEY ("id")
);
