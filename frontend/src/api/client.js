import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '',
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 15000,
})

// Backend health
export const getBackendHealth = async () => {
  const { data } = await api.get('/health')
  return data
}

// Projects
export const getProjects = async () => {
  const { data } = await api.get('/api/projects')
  return data.data || []
}

export const getProjectById = async (id) => {
  const { data } = await api.get(`/api/projects/${id}`)
  return data.data
}

export const createProject = async (payload) => {
  const { data } = await api.post('/api/projects', payload)
  return data.data
}

export const updateProject = async (id, payload) => {
  const { data } = await api.put(`/api/projects/${id}`, payload)
  return data.data
}

export const deleteProject = async (id) => {
  const { data } = await api.delete(`/api/projects/${id}`)
  return data.data
}

// API Services
export const getServicesByProject = async (projectId) => {
  const { data } = await api.get(`/api/services/project/${projectId}`)
  return data.data || []
}

export const getServiceById = async (id) => {
  const { data } = await api.get(`/api/services/${id}`)
  return data.data
}

export const createApiService = async (payload) => {
  const { data } = await api.post('/api/services', payload)
  return data.data
}

export const updateApiService = async (id, payload) => {
  const { data } = await api.put(`/api/services/${id}`, payload)
  return data.data
}

export const deleteApiService = async (id) => {
  const { data } = await api.delete(`/api/services/${id}`)
  return data.data
}

// Health Checks
export const runServiceHealthCheck = async (serviceId) => {
  const { data } = await api.post(`/api/services/${serviceId}/check`)
  return data.data
}

export const getServiceChecks = async (serviceId, limit = 20) => {
  const { data } = await api.get(`/api/services/${serviceId}/checks`, {
    params: { limit },
  })
  return data.data || []
}

// Incidents
export const getIncidents = async (params = {}) => {
  const { data } = await api.get('/api/incidents', { params })
  return data.data || []
}

export const getIncidentById = async (id) => {
  const { data } = await api.get(`/api/incidents/${id}`)
  return data.data
}

export const updateIncidentStatus = async (id, status) => {
  const { data } = await api.patch(`/api/incidents/${id}/status`, { status })
  return data.data
}

export default api
