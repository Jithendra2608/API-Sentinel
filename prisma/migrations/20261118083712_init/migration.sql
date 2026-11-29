-- CreateEnum
CREATE TYPE "ContractFormat" AS ENUM ('OPENAPI', 'GRAPHQL', 'OTHER');

-- CreateEnum
CREATE TYPE "Environment" AS ENUM ('DEVELOPMENT', 'STAGING', 'PRODUCTION');

-- CreateEnum
CREATE TYPE "HttpMethod" AS ENUM ('GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'HEAD', 'OPTIONS');

-- CreateEnum
CREATE TYPE "CheckStatus" AS ENUM ('SUCCESS', 'FAILURE', 'TIMEOUT');

-- CreateEnum
CREATE TYPE "Severity" AS ENUM ('LOW', 'MEDIUM', 'HIGH', 'CRITICAL');

-- CreateEnum
CREATE TYPE "IncidentStatus" AS ENUM ('OPEN', 'ACKNOWLEDGED', 'RESOLVED');

-- CreateEnum
CREATE TYPE "ChangeType" AS ENUM ('ENDPOINT_REMOVED', 'METHOD_REMOVED', 'REQUIRED_PARAM_ADDED', 'PARAM_REMOVED', 'PARAM_TYPE_CHANGED', 'RESPONSE_SCHEMA_CHANGED', 'OTHER');

-- CreateTable
CREATE TABLE "Project" (
    "id" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "createdAt" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "Project_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ApiService" (
    "id" UUID NOT NULL,
    "projectId" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "baseUrl" TEXT NOT NULL,
    "description" TEXT,
    "healthPath" TEXT NOT NULL DEFAULT '/health',
    "httpMethod" "HttpMethod" NOT NULL DEFAULT 'GET',
    "expectedStatus" INTEGER NOT NULL DEFAULT 200,
    "checkIntervalSec" INTEGER NOT NULL DEFAULT 60,
    "timeoutMs" INTEGER NOT NULL DEFAULT 5000,
    "createdAt" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "ApiService_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Consumer" (
    "id" UUID NOT NULL,
    "projectId" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "createdAt" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "Consumer_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ApiContract" (
    "id" UUID NOT NULL,
    "apiServiceId" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "format" "ContractFormat" NOT NULL DEFAULT 'OPENAPI',
    "createdAt" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ApiContract_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ContractVersion" (
    "id" UUID NOT NULL,
    "contractId" UUID NOT NULL,
    "version" TEXT NOT NULL,
    "definition" JSONB NOT NULL,
    "checksum" TEXT,
    "isCurrent" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ContractVersion_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Endpoint" (
    "id" UUID NOT NULL,
    "apiServiceId" UUID NOT NULL,
    "method" "HttpMethod" NOT NULL,
    "path" TEXT NOT NULL,
    "createdAt" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Endpoint_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Dependency" (
    "id" UUID NOT NULL,
    "consumerId" UUID NOT NULL,
    "apiServiceId" UUID NOT NULL,
    "environment" "Environment" NOT NULL DEFAULT 'PRODUCTION',
    "createdAt" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Dependency_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "DependencyEndpoint" (
    "id" UUID NOT NULL,
    "dependencyId" UUID NOT NULL,
    "endpointId" UUID NOT NULL,

    CONSTRAINT "DependencyEndpoint_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "BreakingChange" (
    "id" UUID NOT NULL,
    "fromVersionId" UUID NOT NULL,
    "toVersionId" UUID NOT NULL,
    "endpointId" UUID,
    "changeType" "ChangeType" NOT NULL,
    "severity" "Severity" NOT NULL DEFAULT 'HIGH',
    "description" TEXT NOT NULL,
    "detectedAt" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "BreakingChange_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ApiCheck" (
    "id" UUID NOT NULL,
    "apiServiceId" UUID NOT NULL,
    "incidentId" UUID,
    "environment" "Environment" NOT NULL DEFAULT 'PRODUCTION',
    "status" "CheckStatus" NOT NULL,
    "statusCode" INTEGER,
    "responseTimeMs" INTEGER,
    "errorMessage" TEXT,
    "checkedAt" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ApiCheck_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Incident" (
    "id" UUID NOT NULL,
    "apiServiceId" UUID NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT,
    "severity" "Severity" NOT NULL DEFAULT 'MEDIUM',
    "status" "IncidentStatus" NOT NULL DEFAULT 'OPEN',
    "detectedAt" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "resolvedAt" TIMESTAMPTZ(6),
    "updatedAt" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "Incident_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "ApiService_projectId_idx" ON "ApiService"("projectId");

-- CreateIndex
CREATE INDEX "Consumer_projectId_idx" ON "Consumer"("projectId");

-- CreateIndex
CREATE INDEX "ApiContract_apiServiceId_idx" ON "ApiContract"("apiServiceId");

-- CreateIndex
CREATE UNIQUE INDEX "ContractVersion_contractId_version_key" ON "ContractVersion"("contractId", "version");

-- CreateIndex
CREATE UNIQUE INDEX "Endpoint_apiServiceId_method_path_key" ON "Endpoint"("apiServiceId", "method", "path");

-- CreateIndex
CREATE INDEX "Dependency_apiServiceId_idx" ON "Dependency"("apiServiceId");

-- CreateIndex
CREATE UNIQUE INDEX "Dependency_consumerId_apiServiceId_environment_key" ON "Dependency"("consumerId", "apiServiceId", "environment");

-- CreateIndex
CREATE INDEX "DependencyEndpoint_endpointId_idx" ON "DependencyEndpoint"("endpointId");

-- CreateIndex
CREATE UNIQUE INDEX "DependencyEndpoint_dependencyId_endpointId_key" ON "DependencyEndpoint"("dependencyId", "endpointId");

-- CreateIndex
CREATE INDEX "BreakingChange_fromVersionId_idx" ON "BreakingChange"("fromVersionId");

-- CreateIndex
CREATE INDEX "BreakingChange_toVersionId_idx" ON "BreakingChange"("toVersionId");

-- CreateIndex
CREATE INDEX "BreakingChange_endpointId_idx" ON "BreakingChange"("endpointId");

-- CreateIndex
CREATE INDEX "ApiCheck_apiServiceId_checkedAt_idx" ON "ApiCheck"("apiServiceId", "checkedAt");

-- CreateIndex
CREATE INDEX "ApiCheck_incidentId_idx" ON "ApiCheck"("incidentId");

-- CreateIndex
CREATE INDEX "Incident_apiServiceId_idx" ON "Incident"("apiServiceId");

-- CreateIndex
CREATE INDEX "Incident_status_idx" ON "Incident"("status");

-- AddForeignKey
ALTER TABLE "ApiService" ADD CONSTRAINT "ApiService_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "Project"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Consumer" ADD CONSTRAINT "Consumer_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "Project"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ApiContract" ADD CONSTRAINT "ApiContract_apiServiceId_fkey" FOREIGN KEY ("apiServiceId") REFERENCES "ApiService"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ContractVersion" ADD CONSTRAINT "ContractVersion_contractId_fkey" FOREIGN KEY ("contractId") REFERENCES "ApiContract"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Endpoint" ADD CONSTRAINT "Endpoint_apiServiceId_fkey" FOREIGN KEY ("apiServiceId") REFERENCES "ApiService"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Dependency" ADD CONSTRAINT "Dependency_consumerId_fkey" FOREIGN KEY ("consumerId") REFERENCES "Consumer"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Dependency" ADD CONSTRAINT "Dependency_apiServiceId_fkey" FOREIGN KEY ("apiServiceId") REFERENCES "ApiService"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DependencyEndpoint" ADD CONSTRAINT "DependencyEndpoint_dependencyId_fkey" FOREIGN KEY ("dependencyId") REFERENCES "Dependency"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DependencyEndpoint" ADD CONSTRAINT "DependencyEndpoint_endpointId_fkey" FOREIGN KEY ("endpointId") REFERENCES "Endpoint"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "BreakingChange" ADD CONSTRAINT "BreakingChange_fromVersionId_fkey" FOREIGN KEY ("fromVersionId") REFERENCES "ContractVersion"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "BreakingChange" ADD CONSTRAINT "BreakingChange_toVersionId_fkey" FOREIGN KEY ("toVersionId") REFERENCES "ContractVersion"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "BreakingChange" ADD CONSTRAINT "BreakingChange_endpointId_fkey" FOREIGN KEY ("endpointId") REFERENCES "Endpoint"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ApiCheck" ADD CONSTRAINT "ApiCheck_apiServiceId_fkey" FOREIGN KEY ("apiServiceId") REFERENCES "ApiService"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ApiCheck" ADD CONSTRAINT "ApiCheck_incidentId_fkey" FOREIGN KEY ("incidentId") REFERENCES "Incident"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Incident" ADD CONSTRAINT "Incident_apiServiceId_fkey" FOREIGN KEY ("apiServiceId") REFERENCES "ApiService"("id") ON DELETE CASCADE ON UPDATE CASCADE;
