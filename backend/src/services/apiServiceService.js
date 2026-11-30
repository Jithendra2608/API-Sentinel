import prisma from '../config/prisma.js';

// Register a new API service
async function createApiService({
  projectId,
  name,
  baseUrl,
  description,
  healthPath,
  httpMethod,
  expectedStatus,
  checkIntervalSec,
  timeoutMs,
}) {
  return await prisma.apiService.create({
    data: {
      projectId,
      name,
      baseUrl,
      description,
      healthPath,
      httpMethod,
      expectedStatus,
      checkIntervalSec,
      timeoutMs,
    },
  });
}

// Get all API services belonging to a project
async function getApiServicesByProject(projectId) {
  return await prisma.apiService.findMany({
    where: { projectId },
    orderBy: { createdAt: 'desc' },
  });
}

// Get one API service by ID
async function getApiServiceById(id) {
  return await prisma.apiService.findUnique({
    where: { id },
  });
}

// Update an API service (only updates fields that were provided)
async function updateApiService(id, updates) {
  const allowedFields = [
    'name',
    'baseUrl',
    'description',
    'healthPath',
    'httpMethod',
    'expectedStatus',
    'checkIntervalSec',
    'timeoutMs',
  ];

  const data = {};
  for (const field of allowedFields) {
    if (updates[field] !== undefined) {
      data[field] = updates[field];
    }
  }

  return await prisma.apiService.update({
    where: { id },
    data,
  });
}

// Delete an API service
async function deleteApiService(id) {
  return await prisma.apiService.delete({
    where: { id },
  });
}

export {
  createApiService,
  getApiServicesByProject,
  getApiServiceById,
  updateApiService,
  deleteApiService,
};