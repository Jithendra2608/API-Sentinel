/**
 * Consumer Service
 * Manages consumer registration, listing, and deletion
 */

import prisma from './prisma.js';

/**
 * Register a new consumer
 */
async function createConsumer({ projectId, name, description }) {
  return await prisma.consumer.create({
    data: {
      projectId,
      name,
      description
    }
  });
}

/**
 * List all consumers for a project
 */
async function listConsumers(projectId) {
  return await prisma.consumer.findMany({
    where: { projectId },
    include: {
      dependencies: {
        include: {
          apiService: true,
          endpoints: { include: { endpoint: true } }
        }
      }
    },
    orderBy: { createdAt: 'desc' }
  });
}

/**
 * Get consumer by ID
 */
async function getConsumerById(id) {
  return await prisma.consumer.findUnique({
    where: { id },
    include: {
      dependencies: {
        include: {
          apiService: true,
          endpoints: { include: { endpoint: true } }
        }
      }
    }
  });
}

/**
 * Delete a consumer
 */
async function deleteConsumer(id) {
  // Cascade delete handles dependencies
  return await prisma.consumer.delete({
    where: { id }
  });
}

/**
 * Map consumer to API endpoints
 */
async function mapConsumerToEndpoints(consumerId, apiServiceId, endpointIds) {
  // Create dependency
  const dependency = await prisma.dependency.create({
    data: {
      consumerId,
      apiServiceId,
      environment: 'PRODUCTION'
    }
  });

  // Map to specific endpoints
  await prisma.dependencyEndpoint.createMany({
    data: endpointIds.map(endpointId => ({
      dependencyId: dependency.id,
      endpointId
    }))
  });

  return dependency;
}

export {
  createConsumer,
  listConsumers,
  getConsumerById,
  deleteConsumer,
  mapConsumerToEndpoints
};