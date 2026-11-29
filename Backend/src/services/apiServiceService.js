
import prisma from '../config/prisma.js';

// Register a new API service
export const createApiService = async ({
  projectId,
  name,
  baseUrl,
  description,
  healthPath,
  httpMethod,
  expectedStatus,
  checkIntervalSec,
  timeoutMs
}) => {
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
      timeoutMs
    }
  });
};

// Get all API services belonging to a project
export const getApiServicesByProject = async (projectId) => {
  return await prisma.apiService.findMany({
    where: {
      projectId
    },
    orderBy: {
      createdAt: 'desc'
    }
  });
};

// Get one API service by ID
export const getApiServiceById = async (id) => {
  return await prisma.apiService.findUnique({
    where: {
      id
    }
  });
};
