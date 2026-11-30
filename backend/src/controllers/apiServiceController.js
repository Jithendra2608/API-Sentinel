import {
  createApiService,
  getApiServicesByProject,
  getApiServiceById,
  updateApiService,
  deleteApiService,
} from '../services/apiServiceService.js';

async function createApiServiceController(req, res, next) {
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
      timeoutMs,
    } = req.body;

    if (!projectId || !name || !baseUrl) {
      return res.status(400).json({
        message: 'projectId, name and baseUrl are required',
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
      timeoutMs,
    });

    res.status(201).json({
      message: 'API service registered successfully',
      data: apiService,
    });
  } catch (error) {
    next(error);
  }
}

async function getApiServicesByProjectController(req, res, next) {
  try {
    const { projectId } = req.params;
    const apiServices = await getApiServicesByProject(projectId);

    res.status(200).json({
      message: 'API services retrieved successfully',
      data: apiServices,
    });
  } catch (error) {
    next(error);
  }
}

async function getApiServiceByIdController(req, res, next) {
  try {
    const { id } = req.params;
    const apiService = await getApiServiceById(id);

    if (!apiService) {
      return res.status(404).json({
        message: 'API service not found',
      });
    }

    res.status(200).json({
      message: 'API service retrieved successfully',
      data: apiService,
    });
  } catch (error) {
    next(error);
  }
}

async function updateApiServiceController(req, res, next) {
  try {
    const { id } = req.params;
    const updated = await updateApiService(id, req.body);

    res.status(200).json({
      message: 'API service updated successfully',
      data: updated,
    });
  } catch (error) {
    next(error);
  }
}

async function deleteApiServiceController(req, res, next) {
  try {
    const { id } = req.params;
    const deleted = await deleteApiService(id);

    res.status(200).json({
      message: 'API service deleted successfully',
      data: deleted,
    });
  } catch (error) {
    next(error);
  }
}

export {
  createApiServiceController,
  getApiServicesByProjectController,
  getApiServiceByIdController,
  updateApiServiceController,
  deleteApiServiceController,
};