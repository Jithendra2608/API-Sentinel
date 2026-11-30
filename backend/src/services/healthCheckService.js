import axios from 'axios';
import prisma from '../config/prisma.js';
import { handleCheckIncident } from './incidentService.js';

// Run a health check for a registered API service
async function runHealthCheck(apiServiceId) {
  const apiService = await prisma.apiService.findUnique({
    where: { id: apiServiceId },
  });

  if (!apiService) {
    const err = new Error('API service not found');
    err.statusCode = 404;
    throw err;
  }

  const healthUrl = `${apiService.baseUrl}${apiService.healthPath}`;
  const startTime = Date.now();

  try {
    const response = await axios({
      method: apiService.httpMethod,
      url: healthUrl,
      timeout: apiService.timeoutMs,
      validateStatus: () => true,
    });

    const responseTimeMs = Date.now() - startTime;
    const status = response.status === apiService.expectedStatus ? 'SUCCESS' : 'FAILURE';

    const check = await prisma.apiCheck.create({
      data: {
        apiServiceId: apiService.id,
        status,
        statusCode: response.status,
        responseTimeMs,
      },
    });

    await handleCheckIncident(apiService, check);
    return check;
  } catch (error) {
    const responseTimeMs = Date.now() - startTime;
    const status =
      error.code === 'ECONNABORTED' || error.code === 'ETIMEDOUT' ? 'TIMEOUT' : 'FAILURE';

    const check = await prisma.apiCheck.create({
      data: {
        apiServiceId: apiService.id,
        status,
        statusCode: error.response?.status ?? null,
        responseTimeMs,
        errorMessage: error.message,
      },
    });

    await handleCheckIncident(apiService, check);
    return check;
  }
}

// Get recent health checks for an API service
async function getHealthChecksByService(apiServiceId, limit = 20) {
  return await prisma.apiCheck.findMany({
    where: { apiServiceId },
    orderBy: { checkedAt: 'desc' },
    take: limit,
  });
}

export { runHealthCheck, getHealthChecksByService };