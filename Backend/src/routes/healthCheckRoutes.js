import express from 'express';
import {
  runHealthCheckController,
  getHealthChecksByServiceController,
} from '../controllers/healthCheckController.js';

const router = express.Router();

router.post('/:id/check', runHealthCheckController);
router.get('/:id/checks', getHealthChecksByServiceController);

export default router;