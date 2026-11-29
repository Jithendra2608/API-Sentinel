import app from './app.js';
import { startHealthCheckScheduler } from './services/schedulerService.js';






const PORT = process.env.PORT || 3000;


app.listen(PORT, () => {
  console.log(`API Sentinel backend running on port ${PORT}`);
  startHealthCheckScheduler();
});