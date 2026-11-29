import express from 'express';

import {
  runHealthCheckController
} from '../controllers/healthCheckController.js';

const router = express.Router();

router.post('/:id/check', runHealthCheckController);

export default router;