import { runHealthCheck } from '../services/healthCheckService.js';


export const runHealthCheckController = async (req, res, next) => {
  try {
    const { id } = req.params;

    const check = await runHealthCheck(id);

    res.status(201).json({
      message: 'Health check completed successfully',
      data: check
    });
  } catch (error) {
    next(error);
  }
};