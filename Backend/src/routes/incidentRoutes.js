import express from 'express';
import {
  getIncidentsController,
  getIncidentByIdController,
  updateIncidentStatusController,
} from '../controllers/incidentController.js';

const router = express.Router();

router.get('/', getIncidentsController);
router.get('/:id', getIncidentByIdController);
router.patch('/:id/status', updateIncidentStatusController);

export default router;