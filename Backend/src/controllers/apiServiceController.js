
import {
  createApiService,
  getApiServicesByProject,
  getApiServiceById
} from '../services/apiServiceService.js';

// Register a new API service
export const createApiServiceController = async (req, res, next) => {
  try {
    const {
      projectId,
      name,
      baseUrl,
      description,
      healthPath,
      httpMethod,
      expectedStatus,
      checkIntervalSec,
      timeoutMs
    } = req.body;

    if (!projectId || !name || !baseUrl) {
      return res.status(400).json({
        message: 'projectId, name and baseUrl are required'
      });
    }

    const apiService = await createApiService({
      projectId,
      name,
      baseUrl,
      description,
      healthPath,
      httpMethod,
      expectedStatus,
      checkIntervalSec,
      timeoutMs
    });

    res.status(201).json({
      message: 'API service registered successfully',
      data: apiService
    });
  } catch (error) {
    next(error);
  }
};

// Get all API services for a project
export const getApiServicesByProjectController = async (req, res, next) => {
  try {
    const { projectId } = req.params;

    const apiServices = await getApiServicesByProject(projectId);

    res.status(200).json({
      message: 'API services retrieved successfully',
      data: apiServices
    });
  } catch (error) {
    next(error);
  }
};

// Get one API service
export const getApiServiceByIdController = async (req, res, next) => {
  try {
    const { id } = req.params;

    const apiService = await getApiServiceById(id);

    if (!apiService) {
      return res.status(404).json({
        message: 'API service not found'
      });
    }

    res.status(200).json({
      message: 'API service retrieved successfully',
      data: apiService
    });
  } catch (error) {
    next(error);
  }
};
