import express from 'express';
import {
  createApiServiceController,
  getApiServicesByProjectController,
  getApiServiceByIdController,
  updateApiServiceController,
  deleteApiServiceController,
} from '../controllers/apiServiceController.js';

const router = express.Router();

router.post('/', createApiServiceController);
router.get('/project/:projectId', getApiServicesByProjectController);
router.get('/:id', getApiServiceByIdController);
router.put('/:id', updateApiServiceController);
router.delete('/:id', deleteApiServiceController);

export default router;