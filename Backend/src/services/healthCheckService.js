
import axios from 'axios';
import prisma from '../config/prisma.js';

// Run a health check for a registered API service
export const runHealthCheck = async (apiServiceId) => {

  // Get the API service details using its ID
  const apiService = await prisma.apiService.findUnique({
    where: {
      id: apiServiceId
    }
  });

  // Check whether the API service exists
  if (!apiService) {
    throw new Error('API service not found');
  }

  // Construct the complete health check URL
  const healthUrl = `${apiService.baseUrl}${apiService.healthPath}`;

  // Record the start time before sending the request
  const startTime = Date.now();

  try {
    // Send an HTTP request to the registered API
    const response = await axios({
      method: apiService.httpMethod,
      url: healthUrl,
      timeout: apiService.timeoutMs,
      validateStatus: () => true
    });

    // Calculate the API response time in milliseconds
    const responseTimeMs = Date.now() - startTime;

    // Compare the actual status code with the expected status code
    const status = response.status === apiService.expectedStatus
      ? 'SUCCESS'
      : 'FAILURE';

    // Save the health check result in the ApiCheck table
    const check = await prisma.apiCheck.create({
      data: {
        apiServiceId: apiService.id,
        status,
        statusCode: response.status,
        responseTimeMs
      }
    });

    return check;

  } catch (error) {

    // Calculate the time taken before the request failed
    const responseTimeMs = Date.now() - startTime;

    // Identify whether the request failed because of a timeout
    const status =
      error.code === 'ECONNABORTED' || error.code === 'ETIMEDOUT'
        ? 'TIMEOUT'
        : 'FAILURE';

    // Save the failed health check result in the ApiCheck table
    const check = await prisma.apiCheck.create({
      data: {
        apiServiceId: apiService.id,
        status,
        statusCode: error.response?.status ?? null,
        responseTimeMs,
        errorMessage: error.message
      }
    });

    return check;
  }
};
