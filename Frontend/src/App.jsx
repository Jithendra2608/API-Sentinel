import { useCallback, useEffect, useState } from 'react'
import {
  Play,
  Plus,
  Loader2,
  ArrowRight,
  Clock,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react'
import DashboardLayout from './layouts/DashboardLayout'
import DashboardStats from './components/DashboardStats'
import ApiHealthChart from './components/ApiHealthChart'
import ProjectsView from './components/ProjectsView'
import ServicesView from './components/ServicesView'
import RoadmapView from './components/RoadmapView'
import Modal from './components/Modal'
import { MethodBadge, StatusBadge } from './components/StatusBadge'
import {
  getBackendHealth,
  getProjects,
  createProject,
  updateProject,
  deleteProject,
  getServicesByProject,
  createApiService,
  runServiceHealthCheck,
} from './api/client'

const HISTORY_STORAGE_KEY = 'api_sentinel_check_history_v1'

function loadStoredHistory() {
  try {
    const raw = localStorage.getItem(HISTORY_STORAGE_KEY)
    return raw ? JSON.parse(raw) : {}
  } catch {
    return {}
  }
}

function App() {
  const [activeTab, setActiveTab] = useState('dashboard')
  const [backendStatus, setBackendStatus] = useState('checking')
  const [projects, setProjects] = useState([])
  const [selectedProjectId, setSelectedProjectId] = useState('')
  const [services, setServices] = useState([])
  const [checkHistory, setCheckHistory] = useState(loadStoredHistory)
  const [checkingIds, setCheckingIds] = useState({})
  const [isRefreshing, setIsRefreshing] = useState(false)
  const [isRunningAll, setIsRunningAll] = useState(false)
  const [toast, setToast] = useState(null)

  // Project modal state
  const [projectModalOpen, setProjectModalOpen] = useState(false)
  const [editingProject, setEditingProject] = useState(null)
  const [projectForm, setProjectForm] = useState({ name: '', description: '' })
  const [savingProject, setSavingProject] = useState(false)

  // Service modal state
  const [serviceModalOpen, setServiceModalOpen] = useState(false)
  const [serviceForm, setServiceForm] = useState({
    name: '',
    baseUrl: '',
    description: '',
    healthPath: '/health',
    httpMethod: 'GET',
    expectedStatus: 200,
    checkIntervalSec: 60,
    timeoutMs: 5000,
  })
  const [savingService, setSavingService] = useState(false)

  const showToast = useCallback((type, message) => {
    setToast({ type, message })
    setTimeout(() => {
      setToast((prev) => (prev?.message === message ? null : prev))
    }, 3500)
  }, [])

  // Persist check history locally so recent results survive page reloads
  useEffect(() => {
    try {
      localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(checkHistory))
    } catch {
      // Ignore storage quota errors
    }
  }, [checkHistory])

  const latestChecks = Object.fromEntries(
    Object.entries(checkHistory)
      .filter(([, list]) => Array.isArray(list) && list.length > 0)
      .map(([serviceId, list]) => [serviceId, list[0]])
  )

  const fetchInitialData = useCallback(async () => {
    setIsRefreshing(true)
    setBackendStatus('checking')
    try {
      await getBackendHealth()
      setBackendStatus('online')
      const projectList = await getProjects()
      setProjects(projectList)
      setSelectedProjectId((prev) => {
        if (prev && projectList.some((p) => p.id === prev)) return prev
        return projectList[0]?.id || ''
      })
    } catch {
      setBackendStatus('offline')
    } finally {
      setIsRefreshing(false)
    }
  }, [])

  const fetchServices = useCallback(async (projectId) => {
    if (!projectId) {
      setServices([])
      return
    }
    try {
      const list = await getServicesByProject(projectId)
      setServices(list)
    } catch {
      setServices([])
    }
  }, [])

  useEffect(() => {
    fetchInitialData()
  }, [fetchInitialData])

  useEffect(() => {
    fetchServices(selectedProjectId)
  }, [selectedProjectId, fetchServices])

  const selectedProject = projects.find((p) => p.id === selectedProjectId) || null

  const handleOpenNewProject = () => {
    setEditingProject(null)
    setProjectForm({ name: '', description: '' })
    setProjectModalOpen(true)
  }

  const handleOpenEditProject = (project) => {
    setEditingProject(project)
    setProjectForm({
      name: project.name || '',
      description: project.description || '',
    })
    setProjectModalOpen(true)
  }

  const handleSaveProject = async (e) => {
    e.preventDefault()
    if (!projectForm.name.trim()) return
    setSavingProject(true)
    try {
      if (editingProject) {
        const updated = await updateProject(editingProject.id, {
          name: projectForm.name.trim(),
          description: projectForm.description.trim() || null,
        })
        setProjects((prev) => prev.map((p) => (p.id === updated.id ? updated : p)))
        showToast('success', `Updated project "${updated.name}"`)
      } else {
        const created = await createProject({
          name: projectForm.name.trim(),
          description: projectForm.description.trim() || null,
        })
        setProjects((prev) => [created, ...prev])
        setSelectedProjectId(created.id)
        showToast('success', `Created project "${created.name}"`)
      }
      setProjectModalOpen(false)
    } catch (err) {
      showToast('error', err.response?.data?.message || 'Failed to save project')
    } finally {
      setSavingProject(false)
    }
  }

  const handleDeleteProject = async (project) => {
    if (!window.confirm(`Delete project "${project.name}" and all its API services?`)) {
      return
    }
    try {
      await deleteProject(project.id)
      const remaining = projects.filter((p) => p.id !== project.id)
      setProjects(remaining)
      if (selectedProjectId === project.id) {
        setSelectedProjectId(remaining[0]?.id || '')
      }
      showToast('success', `Deleted project "${project.name}"`)
    } catch (err) {
      showToast('error', err.response?.data?.message || 'Failed to delete project')
    }
  }

  const handleOpenNewService = () => {
    setServiceForm({
      name: '',
      baseUrl: '',
      description: '',
      healthPath: '/health',
      httpMethod: 'GET',
      expectedStatus: 200,
      checkIntervalSec: 60,
      timeoutMs: 5000,
    })
    setServiceModalOpen(true)
  }

  const handleCreateService = async (e) => {
    e.preventDefault()
    if (!selectedProjectId || !serviceForm.name.trim() || !serviceForm.baseUrl.trim()) return
    setSavingService(true)
    try {
      const created = await createApiService({
        projectId: selectedProjectId,
        name: serviceForm.name.trim(),
        baseUrl: serviceForm.baseUrl.trim().replace(/\/+$/, ''),
        description: serviceForm.description.trim() || undefined,
        healthPath: serviceForm.healthPath.trim() || '/health',
        httpMethod: serviceForm.httpMethod,
        expectedStatus: Number(serviceForm.expectedStatus) || 200,
        checkIntervalSec: Number(serviceForm.checkIntervalSec) || 60,
        timeoutMs: Number(serviceForm.timeoutMs) || 5000,
      })
      setServices((prev) => [created, ...prev])
      setServiceModalOpen(false)
      showToast('success', `Registered API "${created.name}"`)
    } catch (err) {
      showToast('error', err.response?.data?.message || 'Failed to register API service')
    } finally {
      setSavingService(false)
    }
  }

  const handleRunCheck = async (serviceId) => {
    setCheckingIds((prev) => ({ ...prev, [serviceId]: true }))
    try {
      const check = await runServiceHealthCheck(serviceId)
      setCheckHistory((prev) => ({
        ...prev,
        [serviceId]: [check, ...(prev[serviceId] || [])].slice(0, 20),
      }))
      showToast(
        check.status === 'SUCCESS' ? 'success' : 'error',
        `Check ${check.status} (${check.responseTimeMs ?? 0} ms)`
      )
    } catch (err) {
      showToast('error', err.response?.data?.message || 'Failed to run health check')
    } finally {
      setCheckingIds((prev) => ({ ...prev, [serviceId]: false }))
    }
  }

  const handleRunAllChecks = async () => {
    if (services.length === 0) return
    setIsRunningAll(true)
    try {
      await Promise.all(services.map((s) => handleRunCheck(s.id)))
    } finally {
      setIsRunningAll(false)
    }
  }

  return (
    <DashboardLayout
      activeTab={activeTab}
      onTabChange={setActiveTab}
      projects={projects}
      selectedProjectId={selectedProjectId}
      onSelectProject={setSelectedProjectId}
      backendStatus={backendStatus}
      onRefresh={() => {
        fetchInitialData()
        if (selectedProjectId) fetchServices(selectedProjectId)
      }}
      isRefreshing={isRefreshing}
      onOpenNewProject={handleOpenNewProject}
      onOpenNewService={handleOpenNewService}
    >
      {/* Toast Notification */}
      {toast && (
        <div
          className={`fixed bottom-5 right-5 z-50 flex items-center gap-2.5 rounded-xl border px-4 py-3 text-sm font-medium shadow-xl backdrop-blur-md ${
            toast.type === 'success'
              ? 'border-emerald-500/30 bg-emerald-950/90 text-emerald-200'
              : 'border-rose-500/30 bg-rose-950/90 text-rose-200'
          }`}
        >
          {toast.type === 'success' ? (
            <CheckCircle2 size={17} className="text-emerald-400" />
          ) : (
            <AlertCircle size={17} className="text-rose-400" />
          )}
          <span>{toast.message}</span>
        </div>
      )}

      {activeTab === 'dashboard' && (
        <div className="space-y-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="text-2xl font-bold tracking-tight text-white">
                Dashboard Overview
              </h2>
              <p className="mt-1 text-sm text-slate-400">
                {selectedProject
                  ? `Monitoring ${services.length} registered endpoint${
                      services.length === 1 ? '' : 's'
                    } in ${selectedProject.name}`
                  : 'Create a project and register APIs to begin live health monitoring.'}
              </p>
            </div>

            {services.length > 0 && (
              <button
                type="button"
                onClick={handleRunAllChecks}
                disabled={isRunningAll}
                className="inline-flex items-center gap-2 rounded-xl bg-cyan-500 px-4 py-2 text-sm font-semibold text-slate-950 transition hover:bg-cyan-400 disabled:opacity-50"
              >
                {isRunningAll ? (
                  <Loader2 size={15} className="animate-spin" />
                ) : (
                  <Play size={15} />
                )}
                <span>{isRunningAll ? 'Running Checks...' : 'Run All Checks'}</span>
              </button>
            )}
          </div>

          <DashboardStats
            projectCount={projects.length}
            serviceCount={services.length}
            latestChecks={latestChecks}
          />

          <ApiHealthChart services={services} latestChecks={latestChecks} />

          {/* Quick Endpoints Table */}
          <div className="rounded-2xl border border-slate-800/80 bg-slate-900/70 p-6">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h3 className="text-base font-semibold text-white">Registered APIs</h3>
                <p className="text-xs text-slate-400">
                  Trigger on-demand health checks or inspect endpoints
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveTab('services')}
                className="inline-flex items-center gap-1 text-xs font-medium text-cyan-400 hover:text-cyan-300"
              >
                <span>View all</span>
                <ArrowRight size={13} />
              </button>
            </div>

            {services.length === 0 ? (
              <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-800 bg-slate-950/40 py-10 text-center">
                <p className="text-sm font-medium text-slate-400">
                  {selectedProject
                    ? `No APIs registered in "${selectedProject.name}" yet`
                    : 'No project selected'}
                </p>
                <div className="mt-4 flex gap-2.5">
                  {!selectedProject ? (
                    <button
                      type="button"
                      onClick={handleOpenNewProject}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-cyan-500 px-3.5 py-1.5 text-xs font-semibold text-slate-950 hover:bg-cyan-400"
                    >
                      <Plus size={14} /> Create Project
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={handleOpenNewService}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-cyan-500 px-3.5 py-1.5 text-xs font-semibold text-slate-950 hover:bg-cyan-400"
                    >
                      <Plus size={14} /> Register API
                    </button>
                  )}
                </div>
              </div>
            ) : (
              <div className="divide-y divide-slate-800/70">
                {services.slice(0, 5).map((svc) => {
                  const check = latestChecks[svc.id]
                  const isChecking = Boolean(checkingIds[svc.id])
                  return (
                    <div
                      key={svc.id}
                      className="flex flex-wrap items-center justify-between gap-3 py-3.5 first:pt-1 last:pb-1"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2.5">
                          <MethodBadge method={svc.httpMethod} />
                          <span className="font-medium text-white">{svc.name}</span>
                        </div>
                        <p className="mt-1 truncate font-mono text-xs text-slate-400">
                          {svc.baseUrl}
                          {svc.healthPath}
                        </p>
                      </div>

                      <div className="flex items-center gap-3">
                        {check?.responseTimeMs != null && (
                          <span className="inline-flex items-center gap-1 font-mono text-xs text-slate-400">
                            <Clock size={12} />
                            {check.responseTimeMs} ms
                          </span>
                        )}
                        <StatusBadge status={check?.status} />
                        <button
                          type="button"
                          onClick={() => handleRunCheck(svc.id)}
                          disabled={isChecking}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:bg-slate-700 disabled:opacity-50"
                        >
                          {isChecking ? (
                            <Loader2 size={13} className="animate-spin text-cyan-400" />
                          ) : (
                            <Play size={13} className="text-cyan-400" />
                          )}
                          <span>Check</span>
                        </button>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {activeTab === 'projects' && (
        <ProjectsView
          projects={projects}
          selectedProjectId={selectedProjectId}
          onSelectProject={setSelectedProjectId}
          onOpenNewProject={handleOpenNewProject}
          onEditProject={handleOpenEditProject}
          onDeleteProject={handleDeleteProject}
          onNavigateServices={() => setActiveTab('services')}
        />
      )}

      {activeTab === 'services' && (
        <ServicesView
          selectedProject={selectedProject}
          services={services}
          latestChecks={latestChecks}
          checkHistory={checkHistory}
          checkingIds={checkingIds}
          onRunCheck={handleRunCheck}
          onRunAllChecks={handleRunAllChecks}
          onOpenNewService={handleOpenNewService}
          isRunningAll={isRunningAll}
        />
      )}

      {['incidents', 'comparison', 'dependencies'].includes(activeTab) && (
        <RoadmapView tab={activeTab} />
      )}

      {/* Create / Edit Project Modal */}
      <Modal
        isOpen={projectModalOpen}
        onClose={() => setProjectModalOpen(false)}
        title={editingProject ? 'Edit Project' : 'Create New Project'}
        subtitle="Organize your API services under a project workspace."
      >
        <form onSubmit={handleSaveProject} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-300">
              Project Name *
            </label>
            <input
              type="text"
              required
              value={projectForm.name}
              onChange={(e) => setProjectForm((f) => ({ ...f, name: e.target.value }))}
              placeholder="e.g., Core Payments Platform"
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 outline-none focus:border-cyan-500"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-300">
              Description
            </label>
            <textarea
              rows={3}
              value={projectForm.description}
              onChange={(e) => setProjectForm((f) => ({ ...f, description: e.target.value }))}
              placeholder="Optional summary of the APIs in this project..."
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 outline-none focus:border-cyan-500"
            />
          </div>

          <div className="flex justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => setProjectModalOpen(false)}
              className="rounded-xl border border-slate-700 px-4 py-2 text-sm font-medium text-slate-300 hover:bg-slate-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={savingProject}
              className="inline-flex items-center gap-2 rounded-xl bg-cyan-500 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-cyan-400 disabled:opacity-50"
            >
              {savingProject && <Loader2 size={14} className="animate-spin" />}
              <span>{editingProject ? 'Save Changes' : 'Create Project'}</span>
            </button>
          </div>
        </form>
      </Modal>

      {/* Register API Service Modal */}
      <Modal
        isOpen={serviceModalOpen}
        onClose={() => setServiceModalOpen(false)}
        title="Register API Service"
        subtitle={
          selectedProject
            ? `Adding endpoint to ${selectedProject.name}`
            : 'Configure health check target'
        }
        maxWidth="max-w-xl"
      >
        <form onSubmit={handleCreateService} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-300">
                Service Name *
              </label>
              <input
                type="text"
                required
                value={serviceForm.name}
                onChange={(e) => setServiceForm((f) => ({ ...f, name: e.target.value }))}
                placeholder="e.g., Auth Service"
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 outline-none focus:border-cyan-500"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-300">
                HTTP Method
              </label>
              <select
                value={serviceForm.httpMethod}
                onChange={(e) => setServiceForm((f) => ({ ...f, httpMethod: e.target.value }))}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white outline-none focus:border-cyan-500"
              >
                {['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'HEAD', 'OPTIONS'].map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-xs font-medium text-slate-300">
                Base URL *
              </label>
              <input
                type="url"
                required
                value={serviceForm.baseUrl}
                onChange={(e) => setServiceForm((f) => ({ ...f, baseUrl: e.target.value }))}
                placeholder="https://api.example.com"
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 font-mono text-sm text-white placeholder-slate-500 outline-none focus:border-cyan-500"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-300">
                Health Path
              </label>
              <input
                type="text"
                value={serviceForm.healthPath}
                onChange={(e) => setServiceForm((f) => ({ ...f, healthPath: e.target.value }))}
                placeholder="/health"
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 font-mono text-sm text-white placeholder-slate-500 outline-none focus:border-cyan-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-300">
                Expected Status
              </label>
              <input
                type="number"
                value={serviceForm.expectedStatus}
                onChange={(e) =>
                  setServiceForm((f) => ({ ...f, expectedStatus: e.target.value }))
                }
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 font-mono text-sm text-white outline-none focus:border-cyan-500"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-300">
                Interval (sec)
              </label>
              <input
                type="number"
                min={5}
                value={serviceForm.checkIntervalSec}
                onChange={(e) =>
                  setServiceForm((f) => ({ ...f, checkIntervalSec: e.target.value }))
                }
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 font-mono text-sm text-white outline-none focus:border-cyan-500"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-300">
                Timeout (ms)
              </label>
              <input
                type="number"
                min={100}
                value={serviceForm.timeoutMs}
                onChange={(e) =>
                  setServiceForm((f) => ({ ...f, timeoutMs: e.target.value }))
                }
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 font-mono text-sm text-white outline-none focus:border-cyan-500"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-300">
              Description
            </label>
            <input
              type="text"
              value={serviceForm.description}
              onChange={(e) => setServiceForm((f) => ({ ...f, description: e.target.value }))}
              placeholder="Optional notes about this endpoint..."
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 outline-none focus:border-cyan-500"
            />
          </div>

          <div className="flex justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => setServiceModalOpen(false)}
              className="rounded-xl border border-slate-700 px-4 py-2 text-sm font-medium text-slate-300 hover:bg-slate-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={savingService}
              className="inline-flex items-center gap-2 rounded-xl bg-cyan-500 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-cyan-400 disabled:opacity-50"
            >
              {savingService && <Loader2 size={14} className="animate-spin" />}
              <span>Register API</span>
            </button>
          </div>
        </form>
      </Modal>
    </DashboardLayout>
  )
}

export default App
