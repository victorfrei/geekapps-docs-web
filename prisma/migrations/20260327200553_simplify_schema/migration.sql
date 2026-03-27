/*
  Warnings:

  - You are about to drop the `DocPage` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `Document` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `DocumentVersion` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `Organization` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `ProjectRoute` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `ResponseDefinition` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `ResponseField` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `RouteField` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `RouteHeader` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `RouteParam` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `RouteSection` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE "DocPage" DROP CONSTRAINT "DocPage_versionId_fkey";

-- DropForeignKey
ALTER TABLE "Document" DROP CONSTRAINT "Document_organizationId_fkey";

-- DropForeignKey
ALTER TABLE "DocumentVersion" DROP CONSTRAINT "DocumentVersion_documentId_fkey";

-- DropForeignKey
ALTER TABLE "ProjectRoute" DROP CONSTRAINT "ProjectRoute_pageId_fkey";

-- DropForeignKey
ALTER TABLE "ProjectRoute" DROP CONSTRAINT "ProjectRoute_sectionId_fkey";

-- DropForeignKey
ALTER TABLE "ResponseDefinition" DROP CONSTRAINT "ResponseDefinition_routeId_fkey";

-- DropForeignKey
ALTER TABLE "ResponseField" DROP CONSTRAINT "ResponseField_parentId_fkey";

-- DropForeignKey
ALTER TABLE "ResponseField" DROP CONSTRAINT "ResponseField_responseId_fkey";

-- DropForeignKey
ALTER TABLE "RouteField" DROP CONSTRAINT "RouteField_parentId_fkey";

-- DropForeignKey
ALTER TABLE "RouteField" DROP CONSTRAINT "RouteField_routeId_fkey";

-- DropForeignKey
ALTER TABLE "RouteHeader" DROP CONSTRAINT "RouteHeader_routeId_fkey";

-- DropForeignKey
ALTER TABLE "RouteParam" DROP CONSTRAINT "RouteParam_pathRouteId_fkey";

-- DropForeignKey
ALTER TABLE "RouteParam" DROP CONSTRAINT "RouteParam_queryRouteId_fkey";

-- DropForeignKey
ALTER TABLE "RouteSection" DROP CONSTRAINT "RouteSection_pageId_fkey";

-- DropTable
DROP TABLE "DocPage";

-- DropTable
DROP TABLE "Document";

-- DropTable
DROP TABLE "DocumentVersion";

-- DropTable
DROP TABLE "Organization";

-- DropTable
DROP TABLE "ProjectRoute";

-- DropTable
DROP TABLE "ResponseDefinition";

-- DropTable
DROP TABLE "ResponseField";

-- DropTable
DROP TABLE "RouteField";

-- DropTable
DROP TABLE "RouteHeader";

-- DropTable
DROP TABLE "RouteParam";

-- DropTable
DROP TABLE "RouteSection";

-- DropEnum
DROP TYPE "ApiMethod";

-- DropEnum
DROP TYPE "FieldType";

-- CreateTable
CREATE TABLE "Organizations" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "description" TEXT NOT NULL DEFAULT '',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Organizations_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Documents" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT NOT NULL DEFAULT '',
    "environment" "Environment" NOT NULL DEFAULT 'Sandbox',
    "domain" TEXT,
    "subdomain" TEXT,
    "config" JSONB,
    "organizationId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Documents_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Pages" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "order" INTEGER NOT NULL DEFAULT 0,
    "content" JSONB,
    "published" JSONB,
    "documentId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Pages_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Organizations_slug_key" ON "Organizations"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "Documents_domain_key" ON "Documents"("domain");

-- CreateIndex
CREATE UNIQUE INDEX "Documents_subdomain_key" ON "Documents"("subdomain");

-- CreateIndex
CREATE UNIQUE INDEX "Pages_documentId_slug_key" ON "Pages"("documentId", "slug");

-- AddForeignKey
ALTER TABLE "Documents" ADD CONSTRAINT "Documents_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "Organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Pages" ADD CONSTRAINT "Pages_documentId_fkey" FOREIGN KEY ("documentId") REFERENCES "Documents"("id") ON DELETE CASCADE ON UPDATE CASCADE;
