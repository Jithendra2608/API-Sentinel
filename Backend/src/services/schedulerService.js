import cron from 'node-cron';
import prisma from '../config/prisma.js';
import { runHealthCheck } from './healthCheckService.js';

let isPolling = false;

// Check which API services are due for a health check and run them
async function runScheduledChecks() {
  if (isPolling) return;
  isPolling = true;

  try {
    const services = await prisma.apiService.findMany({
      include: {
        checks: {
          orderBy: { checkedAt: 'desc' },
          take: 1,
        },
      },
    });

    const now = Date.now();

    for (const service of services) {
      const lastCheck = service.checks[0];
      const intervalMs = service.checkIntervalSec * 1000;
      const isDue =
        !lastCheck || now - new Date(lastCheck.checkedAt).getTime() >= intervalMs;

      if (isDue) {
        try {
          await runHealthCheck(service.id);
        } catch (err) {
          console.error(`Scheduled check failed for ${service.name}:`, err.message);
        }
      }
    }
  } catch (error) {
    console.error('Scheduler loop error:', error.message);
  } finally {
    isPolling = false;
  }
}

// Start background cron job (ticks every 30 seconds)
function startHealthCheckScheduler() {
  cron.schedule('*/30 * * * * *', runScheduledChecks);
  console.log('⏱️  Health check scheduler started (30s tick)');
}

export { startHealthCheckScheduler, runScheduledChecks };