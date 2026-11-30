/**
 * Consumer Routes for MCP
 * Exposes consumer management via MCP tools
 */

import {
  createConsumer,
  listConsumers,
  getConsumerById,
  deleteConsumer,
  mapConsumerToEndpoints
} from './consumerService.js';

/**
 * Register a new consumer
 */
async function handleRegisterConsumer(args) {
  const { projectId, name, description } = args;
  return await createConsumer({ projectId, name, description });
}

/**
 * List consumers
 */
async function handleListConsumers(args) {
  const { projectId } = args;
  return await listConsumers(projectId);
}

/**
 * Get consumer details
 */
async function handleGetConsumer(args) {
  const { consumerId } = args;
  return await getConsumerById(consumerId);
}

/**
 * Delete consumer
 */
async function handleDeleteConsumer(args) {
  const { consumerId } = args;
  return await deleteConsumer(consumerId);
}

/**
 * Map consumer to endpoints
 */
async function handleMapEndpoints(args) {
  const { consumerId, apiServiceId, endpointIds } = args;
  return await mapConsumerToEndpoints(consumerId, apiServiceId, endpointIds);
}

export {
  handleRegisterConsumer,
  handleListConsumers,
  handleGetConsumer,
  handleDeleteConsumer,
  handleMapEndpoints
};