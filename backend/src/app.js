import express from 'express';
import cors from 'cors';
import helmet from 'helmet';

import dotenv from 'dotenv';
import morgan from 'morgan';

import projectRoutes from './routes/projectRoutes.js';
import apiServiceRoutes from './routes/apiServiceRoutes.js';
import healthCheckRoutes from './routes/healthCheckRoutes.js';
import errorHandler from './middleware/errorHandler.js';
import incidentRoutes from './routes/incidentRoutes.js';
import apiContractRoutes from './routes/apiContractRoutes.js';


dotenv.config();

const app = express();
app.use(express.json());
app.use(cors());
app.use(helmet());
app.use(morgan('dev'));
// Project routes
app.use('/api/projects', projectRoutes);
//apiServiceService routes
app.use('/api/services', apiServiceRoutes);
// Health Check routes - manually trigger health checks for registered APIs
app.use('/api/services', healthCheckRoutes);

app.use('/api/contracts', apiContractRoutes);

app.use('/api/incidents', incidentRoutes);

app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'healthy',
    message: 'API Sentinel backend is running'
  });
});
app.use(errorHandler);



export default app;