import prisma from './prisma.js';

async function getAffectedConsumers(contractVersionId, breakingChangeType) {
  const version = await prisma.contractVersion.findUnique({
    where: { id: contractVersionId },
    include: {
      contract: {
        include: {
          apiService: true,
          endpoints: true
        }
      },
      changesTo: true
    }
  });

  if (!version) return [];

  const affectedConsumers = [];
  const endpointIds = version.contract.endpoints.map(e => e.id);

  const dependencies = await prisma.dependencyEndpoint.findMany({
    where: { endpointId: { in: endpointIds } },
    include: {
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

async function calculateImpactSeverity(consumerId, changeType) {
  const dep = await prisma.dependency.findFirst({
    where: { consumerId },
    include: { endpoints: true }
  });

  if (!dep) return 'UNKNOWN';

  const highImpactTypes = ['ENDPOINT_REMOVED', 'METHOD_REMOVED', 'REQUIRED_PARAM_ADDED'];
  return highImpactTypes.includes(changeType) ? 'HIGH' : 'MEDIUM';
}

export { getAffectedConsumers, calculateImpactSeverity };