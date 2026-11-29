
import express from 'express';

import {
  createApiServiceController,
  getApiServicesByProjectController,
  getApiServiceByIdController
} from '../controllers/apiServiceController.js';

const router = express.Router();

// Register a new API service
router.post('/', createApiServiceController);

// Get all API services belonging to a project
router.get('/project/:projectId', getApiServicesByProjectController);

// Get one API service by ID
router.get('/:id', getApiServiceByIdController);

export default router;
