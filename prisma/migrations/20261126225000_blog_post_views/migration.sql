-- CreateTable
CREATE TABLE "blog_post_views" (
    "id" TEXT NOT NULL,
    "blogPostId" TEXT NOT NULL,
    "ipAddress" TEXT NOT NULL,
    "userAgent" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "blog_post_views_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "blog_post_views_blogPostId_createdAt_idx" ON "blog_post_views"("blogPostId", "createdAt");

-- CreateIndex
CREATE INDEX "blog_post_views_blogPostId_ipAddress_idx" ON "blog_post_views"("blogPostId", "ipAddress");

-- AddForeignKey
ALTER TABLE "blog_post_views" ADD CONSTRAINT "blog_post_views_blogPostId_fkey" FOREIGN KEY ("blogPostId") REFERENCES "blog_posts"("id") ON DELETE CASCADE ON UPDATE CASCADE;
