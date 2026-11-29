import {
  runHealthCheck,
  getHealthChecksByService,
} from '../services/healthCheckService.js';

async function runHealthCheckController(req, res, next) {
  try {
    const { id } = req.params;
    const check = await runHealthCheck(id);

    res.status(201).json({
      message: 'Health check completed successfully',
      data: check,
    });
  } catch (error) {
    next(error);
  }
}

async function getHealthChecksByServiceController(req, res, next) {
  try {
    const { id } = req.params;
    const limit = Number(req.query.limit) || 20;
    const checks = await getHealthChecksByService(id, limit);

    res.status(200).json({
      message: 'Health checks retrieved successfully',
      data: checks,
    });
  } catch (error) {
    next(error);
  }
}

export { runHealthCheckController, getHealthChecksByServiceController };