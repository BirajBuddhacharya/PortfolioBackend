-- CreateTable
CREATE TABLE "project_views" (
    "id" TEXT NOT NULL,
    "projectId" TEXT NOT NULL,
    "ipAddress" TEXT NOT NULL,
    "location" TEXT,
    "userAgent" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "project_views_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "project_views_projectId_createdAt_idx" ON "project_views"("projectId", "createdAt");

-- CreateIndex
CREATE INDEX "project_views_projectId_ipAddress_idx" ON "project_views"("projectId", "ipAddress");

-- AddForeignKey
ALTER TABLE "project_views" ADD CONSTRAINT "project_views_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "projects"("id") ON DELETE CASCADE ON UPDATE CASCADE;
