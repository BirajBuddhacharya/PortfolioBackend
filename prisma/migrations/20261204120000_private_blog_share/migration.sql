-- AlterEnum
ALTER TYPE "BlogStatus" ADD VALUE 'PRIVATE_SHARED';

-- AlterTable
ALTER TABLE "blog_posts" ADD COLUMN "shareToken" TEXT;

-- CreateIndex
CREATE UNIQUE INDEX "blog_posts_shareToken_key" ON "blog_posts"("shareToken");
