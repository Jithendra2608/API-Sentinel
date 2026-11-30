/**
 * Dependency Impact Service
 * Maps breaking changes to affected consumers and calculates severity
 */

import prisma from './prisma.js';

/**
 * Get all breaking changes and their affected consumers
 */
async function getAffectedConsumers(contractVersionId, breakingChangeType) {
  const version = await prisma.contractVersion.findUnique({
    where: { id: contractVersionId },
    include: {
      contract: {
        include: {
          apiService: {
            include: { endpoints: true }
          }
        }
      },
      changesTo: true
    }
  });

  if (!version) return [];

  const affectedConsumers = [];
  const endpointIds = version.contract.apiService.endpoints.map(e => e.id);
  if (endpointIds.length === 0) return [];

  // Map consumer dependencies to endpoints
  const dependencies = await prisma.dependencyEndpoint.findMany({
    where: {
      endpointId: { in: endpointIds }
    },
    include: {
      endpoint: true,
      dependency: {
        include: {
          consumer: true,
          apiService: true
        }
      }
    }
  });

  for (const dep of dependencies) {
    affectedConsumers.push({
      consumerId: dep.dependency.consumerId,
      consumerName: dep.dependency.consumer.name,
      apiServiceId: dep.dependency.apiServiceId,
      apiServiceName: dep.dependency.apiService.name,
      endpointPath: dep.endpoint.path,
      endpointMethod: dep.endpoint.method,
      changeTypes: version.changesTo.map(c => c.changeType)
    });
  }

  return affectedConsumers;
}

/**
 * Calculate impact severity based on change type
 */
async function calculateImpactSeverity(consumerId, changeType) {
  const dep = await prisma.dependency.findFirst({
    where: { consumerId },
    include: { endpoints: true }
  });

  if (!dep) return 'UNKNOWN';

  const highImpactTypes = ['ENDPOINT_REMOVED', 'METHOD_REMOVED', 'REQUIRED_PARAM_ADDED'];
  return highImpactTypes.includes(changeType) ? 'HIGH' : 'MEDIUM';
}

/**
 * Get impact summary for a contract version
 */
async function getImpactSummary(contractVersionId) {
  const changes = await prisma.breakingChange.findMany({
    where: {
      OR: [
        { fromVersionId: contractVersionId },
        { toVersionId: contractVersionId }
      ]
    },
    include: { endpoint: true }
  });

  const severityCounts = {
    CRITICAL: 0,
    HIGH: 0,
    MEDIUM: 0,
    LOW: 0
  };

  for (const change of changes) {
    severityCounts[change.severity]++;
  }

  return {
    totalChanges: changes.length,
    severityDistribution: severityCounts,
    criticalChanges: changes.filter(c => c.severity === 'CRITICAL')
  };
}

/**
 * Find all consumers affected by a specific endpoint change
 */
async function getConsumersByEndpointChange(endpointId, changeType) {
  const changes = await prisma.breakingChange.findMany({
    where: {
      endpointId,
      changeType
    }
  });

  if (changes.length === 0) return [];

  const dependencies = await prisma.dependencyEndpoint.findMany({
    where: { endpointId },
    include: {
      dependency: {
        include: {
          consumer: true,
          apiService: true
        }
      }
    }
  });

  return dependencies.map(dep => ({
    consumerId: dep.dependency.consumerId,
    consumerName: dep.dependency.consumer.name,
    apiServiceId: dep.dependency.apiServiceId,
    apiServiceName: dep.dependency.apiService.name,
    changeType,
    severity: changes[0].severity
  }));
}

/**
 * Generate detailed impact assessment report with recommendations
 */
async function generateImpactReport(contractVersionId) {
  const affectedConsumers = await getAffectedConsumers(contractVersionId);
  const impactSummary = await getImpactSummary(contractVersionId);

  // Group by consumer
  const consumerGroups = new Map();
  for (const item of affectedConsumers) {
    if (!consumerGroups.has(item.consumerId)) {
      consumerGroups.set(item.consumerId, {
        consumerId: item.consumerId,
        consumerName: item.consumerName,
        services: [],
        changes: 0
      });
    }
    consumerGroups.get(item.consumerId).services.push(item.apiServiceName);
    consumerGroups.get(item.consumerId).changes++;
  }

  // Generate recommendations
  const recommendations = [];
  const changes = await prisma.breakingChange.findMany({
    where: {
      toVersionId: contractVersionId
    }
  });

  for (const change of changes) {
    if (change.severity === 'CRITICAL') {
      recommendations.push({
        priority: 'HIGH',
        action: 'IMMEDIATE_ROLLBACK',
        changeType: change.changeType,
        description: `CRITICAL change detected: ${change.changeType} at ${change.endpoint?.path || 'unknown'}`,
        reason: 'This change could break all dependent services'
      });
    } else if (change.severity === 'HIGH') {
      recommendations.push({
        priority: 'MEDIUM',
        action: 'COORDINATED_DEPLOY',
        changeType: change.changeType,
        description: `HIGH severity change: ${change.changeType}`,
        reason: 'Test with subset of consumers before full rollout'
      });
    }
  }

  return {
    summary: {
      totalChanges: changes.length,
      totalAffected: affectedConsumers.length,
      uniqueConsumers: affectedConsumers.length > 0 ?
        [...new Set(affectedConsumers.map(a => a.consumerId))].length : 0,
      severityDistribution: impactSummary.severityDistribution
    },
    impactedConsumers: Array.from(consumerGroups.values()),
    changes: changes.map(c => ({
      id: c.id,
      changeType: c.changeType,
      severity: c.severity,
      description: c.description,
      endpoint: c.endpoint?.path,
      method: c.endpoint?.method,
      detectedAt: c.detectedAt
    })),
    recommendations,
    generatedAt: new Date().toISOString()
  };
}

export {
  getAffectedConsumers,
  calculateImpactSeverity,
  getImpactSummary,
  getConsumersByEndpointChange,
  generateImpactReport
};