import prisma from '../config/prisma.js';
import { runHealthCheck } from './healthCheckService.js';

// List incidents (optionally filter by status or apiServiceId)
async function getIncidents({ status, apiServiceId } = {}) {
  const where = {};
  if (status) where.status = status;
  if (apiServiceId) where.apiServiceId = apiServiceId;

  return await prisma.incident.findMany({
    where,
    include: {
      apiService: {
        select: { id: true, name: true, baseUrl: true, healthPath: true, projectId: true },
      },
    },
    orderBy: { detectedAt: 'desc' },
  });
}

// Get one incident with its linked health checks
async function getIncidentById(id) {
  return await prisma.incident.findUnique({
    where: { id },
    include: {
      apiService: true,
      checks: {
        orderBy: { checkedAt: 'desc' },
        take: 20,
      },
    },
  });
}

// Manually update incident status (OPEN, ACKNOWLEDGED, RESOLVED)
async function updateIncidentStatus(id, status) {
  const validStatuses = ['OPEN', 'ACKNOWLEDGED', 'RESOLVED'];
  if (!validStatuses.includes(status)) {
    const err = new Error(`Invalid status. Must be one of: ${validStatuses.join(', ')}`);
    err.statusCode = 400;
    throw err;
  }

  if (status === 'RESOLVED') {
    const existing = await prisma.incident.findUnique({
      where: { id },
    });

    if (!existing) {
      const err = new Error('Incident not found');
      err.statusCode = 404;
      throw err;
    }

    const latestCheck = await runHealthCheck(existing.apiServiceId);
    if (latestCheck.status !== 'SUCCESS') {
      const detail = latestCheck.statusCode
        ? `HTTP ${latestCheck.statusCode}`
        : latestCheck.errorMessage || latestCheck.status.toLowerCase();
      const err = new Error(`Cannot resolve: API is still failing (${detail})`);
      err.statusCode = 409;
      throw err;
    }
  }

  return await prisma.incident.update({
    where: { id },
    data: {
      status,
      resolvedAt: status === 'RESOLVED' ? new Date() : null,
    },
  });
}

// Auto-create or auto-resolve an incident based on a health check result
async function handleCheckIncident(apiService, check) {
  const activeIncident = await prisma.incident.findFirst({
    where: {
      apiServiceId: apiService.id,
      status: { in: ['OPEN', 'ACKNOWLEDGED'] },
    },
    orderBy: { detectedAt: 'desc' },
  });

  if (check.status === 'FAILURE' || check.status === 'TIMEOUT') {
    let incident = activeIncident;

    if (!incident) {
      const severity =
        check.status === 'TIMEOUT' || (check.statusCode && check.statusCode >= 500)
          ? 'HIGH'
          : 'MEDIUM';

      incident = await prisma.incident.create({
        data: {
          apiServiceId: apiService.id,
          title: `${apiService.name} ${check.status.toLowerCase()}`,
          description:
            check.errorMessage ||
            `Expected HTTP ${apiService.expectedStatus}, received ${check.statusCode ?? 'no response'}`,
          severity,
          status: 'OPEN',
        },
      });
    }

    // Link this failed check to the active incident
    await prisma.apiCheck.update({
      where: { id: check.id },
      data: { incidentId: incident.id },
    });

    return incident;
  }

  // If check succeeded and an active incident exists, auto-resolve it
  if (check.status === 'SUCCESS' && activeIncident) {
    return await prisma.incident.update({
      where: { id: activeIncident.id },
      data: {
        status: 'RESOLVED',
        resolvedAt: new Date(),
      },
    });
  }

  return null;
}

export {
  getIncidents,
  getIncidentById,
  updateIncidentStatus,
  handleCheckIncident,
};