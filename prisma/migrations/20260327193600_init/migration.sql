-- CreateEnum
CREATE TYPE "Environment" AS ENUM ('Sandbox', 'Production');

-- CreateEnum
CREATE TYPE "ApiMethod" AS ENUM ('GET', 'POST', 'PUT', 'PATCH', 'DELETE');

-- CreateEnum
CREATE TYPE "FieldType" AS ENUM ('string', 'number', 'boolean', 'object', 'array', 'null');

-- CreateTable
CREATE TABLE "Organization" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "description" TEXT NOT NULL DEFAULT '',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Organization_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Document" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT NOT NULL DEFAULT '',
    "environment" "Environment" NOT NULL DEFAULT 'Sandbox',
    "baseUrl" TEXT NOT NULL DEFAULT '',
    "domain" TEXT,
    "subdomain" TEXT,
    "organizationId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Document_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "DocumentVersion" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "documentId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "DocumentVersion_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "DocPage" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "order" INTEGER NOT NULL DEFAULT 0,
    "versionId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "DocPage_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "RouteSection" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "order" INTEGER NOT NULL DEFAULT 0,
    "pageId" TEXT NOT NULL,

    CONSTRAINT "RouteSection_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ProjectRoute" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "method" "ApiMethod" NOT NULL,
    "path" TEXT NOT NULL,
    "summary" TEXT NOT NULL DEFAULT '',
    "order" INTEGER NOT NULL DEFAULT 0,
    "sectionId" TEXT,
    "pageId" TEXT NOT NULL,
    "requestBodyRaw" TEXT NOT NULL DEFAULT '',
    "docContent" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ProjectRoute_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "RouteHeader" (
    "id" TEXT NOT NULL,
    "key" TEXT NOT NULL,
    "value" TEXT NOT NULL DEFAULT '',
    "description" TEXT NOT NULL DEFAULT '',
    "enabled" BOOLEAN NOT NULL DEFAULT true,
    "routeId" TEXT NOT NULL,

    CONSTRAINT "RouteHeader_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "RouteParam" (
    "id" TEXT NOT NULL,
    "key" TEXT NOT NULL,
    "value" TEXT NOT NULL DEFAULT '',
    "description" TEXT NOT NULL DEFAULT '',
    "required" BOOLEAN NOT NULL DEFAULT false,
    "queryRouteId" TEXT,
    "pathRouteId" TEXT,

    CONSTRAINT "RouteParam_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "RouteField" (
    "id" TEXT NOT NULL,
    "key" TEXT NOT NULL,
    "type" "FieldType" NOT NULL DEFAULT 'string',
    "value" TEXT NOT NULL DEFAULT '',
    "description" TEXT NOT NULL DEFAULT '',
    "required" BOOLEAN NOT NULL DEFAULT false,
    "routeId" TEXT,
    "parentId" TEXT,

    CONSTRAINT "RouteField_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ResponseDefinition" (
    "id" TEXT NOT NULL,
    "statusCode" INTEGER NOT NULL,
    "description" TEXT NOT NULL DEFAULT '',
    "bodyRaw" TEXT NOT NULL DEFAULT '',
    "routeId" TEXT NOT NULL,

    CONSTRAINT "ResponseDefinition_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ResponseField" (
    "id" TEXT NOT NULL,
    "key" TEXT NOT NULL,
    "type" "FieldType" NOT NULL DEFAULT 'string',
    "value" TEXT NOT NULL DEFAULT '',
    "description" TEXT NOT NULL DEFAULT '',
    "required" BOOLEAN NOT NULL DEFAULT false,
    "responseId" TEXT,
    "parentId" TEXT,

    CONSTRAINT "ResponseField_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Organization_slug_key" ON "Organization"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "Document_domain_key" ON "Document"("domain");

-- CreateIndex
CREATE UNIQUE INDEX "Document_subdomain_key" ON "Document"("subdomain");

-- AddForeignKey
ALTER TABLE "Document" ADD CONSTRAINT "Document_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "Organization"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DocumentVersion" ADD CONSTRAINT "DocumentVersion_documentId_fkey" FOREIGN KEY ("documentId") REFERENCES "Document"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DocPage" ADD CONSTRAINT "DocPage_versionId_fkey" FOREIGN KEY ("versionId") REFERENCES "DocumentVersion"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RouteSection" ADD CONSTRAINT "RouteSection_pageId_fkey" FOREIGN KEY ("pageId") REFERENCES "DocPage"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProjectRoute" ADD CONSTRAINT "ProjectRoute_sectionId_fkey" FOREIGN KEY ("sectionId") REFERENCES "RouteSection"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProjectRoute" ADD CONSTRAINT "ProjectRoute_pageId_fkey" FOREIGN KEY ("pageId") REFERENCES "DocPage"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RouteHeader" ADD CONSTRAINT "RouteHeader_routeId_fkey" FOREIGN KEY ("routeId") REFERENCES "ProjectRoute"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RouteParam" ADD CONSTRAINT "RouteParam_queryRouteId_fkey" FOREIGN KEY ("queryRouteId") REFERENCES "ProjectRoute"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RouteParam" ADD CONSTRAINT "RouteParam_pathRouteId_fkey" FOREIGN KEY ("pathRouteId") REFERENCES "ProjectRoute"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RouteField" ADD CONSTRAINT "RouteField_routeId_fkey" FOREIGN KEY ("routeId") REFERENCES "ProjectRoute"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RouteField" ADD CONSTRAINT "RouteField_parentId_fkey" FOREIGN KEY ("parentId") REFERENCES "RouteField"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ResponseDefinition" ADD CONSTRAINT "ResponseDefinition_routeId_fkey" FOREIGN KEY ("routeId") REFERENCES "ProjectRoute"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ResponseField" ADD CONSTRAINT "ResponseField_responseId_fkey" FOREIGN KEY ("responseId") REFERENCES "ResponseDefinition"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ResponseField" ADD CONSTRAINT "ResponseField_parentId_fkey" FOREIGN KEY ("parentId") REFERENCES "ResponseField"("id") ON DELETE CASCADE ON UPDATE CASCADE;
