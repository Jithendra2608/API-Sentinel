/**
 * Frontend Integration Module
 * Bridges MCP tools with React components for API Sentinel dashboard
 */

import { loadFromFile } from './contractParser.js';
import { compareVersions, generateReport, searchChanges, getContractVersions, getBreakingChanges } from './comparisonEngine.js';
import { getAffectedConsumers, generateImpactReport } from './impactService.js';
import { createConsumer, listConsumers, getConsumerById, deleteConsumer, mapConsumerToEndpoints } from './consumerService.js';
import prisma from './prisma.js';

/**
 * API Client for Frontend Components
 * Makes MCP tools callable via HTTP-like interface
 */
class APISentinelClient {
  constructor() {
    this.tools = {
      upload: { fn: loadFromFile, name: 'upload_api_specification' },
      compare: compareVersions,
      report: generateReport,
      search: searchChanges,
      versions: getContractVersions,
      changes: getBreakingChanges,
      affected: getAffectedConsumers,
      impact: generateImpactReport,
      consumer: {
        create: createConsumer,
        list: listConsumers,
        get: getConsumerById,
        delete: deleteConsumer,
        map: mapConsumerToEndpoints
      }
    };
  }

  async uploadSpecification(filePath, apiServiceId, name) {
    return await this.tools.upload.fn(filePath);
  }

  async getVersions(contractId) {
    return await getContractVersions(contractId);
  }

  async searchChanges(contractId, filters = {}) {
    return await searchChanges({ contractId, ...filters });
  }

  async getImpactReport(contractVersionId) {
    return await generateImpactReport(contractVersionId);
  }
}

/**
 * React hook for API Sentinel data
 */
export function useAPISentinel() {
  const client = new APISentinelClient();
  return client;
}

/**
 * Dashboard Service - Aggregates data for dashboard views
 */
class DashboardService {
  async getOverview() {
    const contracts = await prisma.apiContract.findMany({
      include: {
        versions: { orderBy: { createdAt: 'desc' }, take: 5 }
      }
    });

    const changes = await prisma.breakingChange.findMany({
      orderBy: { detectedAt: 'desc' },
      take: 10,
      include: { endpoint: true }
    });

    return {
      totalContracts: contracts.length,
      totalChanges: changes.length,
      recentChanges: changes
    };
  }

  async getServiceHealth(apiServiceId) {
    const recentChecks = await prisma.apiCheck.findMany({
      where: { apiServiceId },
      orderBy: { checkedAt: 'desc' },
      take: 100
    });

    const failures = recentChecks.filter(c => c.status === 'FAILURE').length;
    const successRate = recentChecks.length ? (recentChecks.length - failures) / recentChecks.length : 1;

    return {
      totalChecks: recentChecks.length,
      failureRate: 1 - successRate,
      recentFailures: failures,
      averageResponseTime: recentChecks.reduce((sum, c) => sum + (c.responseTimeMs || 0), 0) / recentChecks.length
    };
  }
}

export { APISentinelClient, DashboardService };