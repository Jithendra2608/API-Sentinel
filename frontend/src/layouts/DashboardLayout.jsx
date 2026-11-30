import { useState } from 'react'
import {
  LayoutDashboard,
  FolderKanban,
  Server,
  AlertTriangle,
  GitCompareArrows,
  Network,
  ShieldCheck,
  Menu,
  X,
  Plus,
  RefreshCw,
} from 'lucide-react'

const MENU_ITEMS = [
  { id: 'dashboard', name: 'Dashboard', icon: LayoutDashboard, section: 'core' },
  { id: 'projects', name: 'Projects', icon: FolderKanban, section: 'core' },
  { id: 'services', name: 'API Services', icon: Server, section: 'core' },
  { id: 'incidents', name: 'Incidents', icon: AlertTriangle, section: 'core' },
  { id: 'comparison', name: 'Contract Diff', icon: GitCompareArrows, section: 'roadmap', badge: 'Soon' },
  { id: 'dependencies', name: 'Dependencies', icon: Network, section: 'roadmap', badge: 'Soon' },
]

function DashboardLayout({
  activeTab,
  onTabChange,
  projects,
  selectedProjectId,
  onSelectProject,
  openIncidentCount,
  backendStatus,
  onRefresh,
  isRefreshing,
  onOpenNewProject,
  onOpenNewService,
  children,
}) {
  const [mobileOpen, setMobileOpen] = useState(false)

  const renderNav = (isMobile = false) => (
    <div className="flex h-full flex-col">
      <div className="mb-6 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-neutral-950 text-white">
            <ShieldCheck size={20} />
          </div>
          <div>
            <h1 className="text-base font-bold tracking-tight text-neutral-950">API Sentinel</h1>
            <p className="text-[11px] text-neutral-500">Health &amp; Contract Monitor</p>
          </div>
        </div>
        {isMobile && (
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="rounded-lg p-1.5 text-neutral-500 hover:bg-neutral-100 hover:text-neutral-950"
          >
            <X size={18} />
          </button>
        )}
      </div>

      <p className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-wider text-neutral-400">
        Monitoring
      </p>
      <nav className="space-y-1">
        {MENU_ITEMS.filter((m) => m.section === 'core').map((item) => {
          const Icon = item.icon
          const isActive = activeTab === item.id
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                onTabChange(item.id)
                if (isMobile) setMobileOpen(false)
              }}
              className={`flex w-full items-center justify-between rounded-xl px-3.5 py-2 text-left text-sm font-medium transition ${
                isActive
                  ? 'bg-neutral-950 text-white shadow-xs'
                  : 'text-neutral-600 hover:bg-neutral-100 hover:text-neutral-950'
              }`}
            >
              <span className="flex items-center gap-3">
                <Icon size={17} />
                {item.name}
              </span>
              {item.id === 'incidents' && openIncidentCount > 0 && (
                <span
                  className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                    isActive
                      ? 'bg-white text-neutral-950'
                      : 'bg-rose-100 text-rose-700'
                  }`}
                >
                  {openIncidentCount}
                </span>
              )}
            </button>
          )
        })}
      </nav>

      <p className="mb-2 mt-6 px-3 text-[11px] font-semibold uppercase tracking-wider text-neutral-400">
        Planned Modules
      </p>
      <nav className="space-y-1">
        {MENU_ITEMS.filter((m) => m.section === 'roadmap').map((item) => {
          const Icon = item.icon
          const isActive = activeTab === item.id
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                onTabChange(item.id)
                if (isMobile) setMobileOpen(false)
              }}
              className={`flex w-full items-center justify-between rounded-xl px-3.5 py-2 text-left text-sm font-medium transition ${
                isActive
                  ? 'bg-neutral-900 text-white'
                  : 'text-neutral-500 hover:bg-neutral-100 hover:text-neutral-950'
              }`}
            >
              <span className="flex items-center gap-3">
                <Icon size={17} />
                {item.name}
              </span>
              {item.badge && (
                <span
                  className={`rounded-md px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${
                    isActive
                      ? 'bg-neutral-800 text-neutral-200'
                      : 'bg-neutral-100 text-neutral-500'
                  }`}
                >
                  {item.badge}
                </span>
              )}
            </button>
          )
        })}
      </nav>

      <div className="mt-auto pt-6">
        <div className="rounded-xl border border-neutral-200 bg-neutral-50 p-3.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-neutral-500">Backend API</span>
            <span
              className={`inline-flex items-center gap-1.5 text-xs font-medium ${
                backendStatus === 'online'
                  ? 'text-emerald-700'
                  : backendStatus === 'checking'
                  ? 'text-amber-700'
                  : 'text-rose-700'
              }`}
            >
              <span
                className={`h-2 w-2 rounded-full ${
                  backendStatus === 'online'
                    ? 'bg-emerald-500'
                    : backendStatus === 'checking'
                    ? 'animate-pulse bg-amber-500'
                    : 'bg-rose-500'
                }`}
              />
              {backendStatus === 'online'
                ? 'Connected'
                : backendStatus === 'checking'
                ? 'Checking...'
                : 'Offline'}
            </span>
          </div>
          <p className="mt-1 truncate text-[11px] text-neutral-400">
            {backendStatus === 'online'
              ? 'Express + Prisma ready'
              : 'Start backend on port 3000'}
          </p>
        </div>
      </div>
    </div>
  )

  return (
    <div className="flex min-h-screen bg-neutral-50 text-neutral-950">
      {/* Desktop Sidebar */}
      <aside className="hidden w-60 shrink-0 border-r border-neutral-200 bg-white p-4 lg:block">
        {renderNav(false)}
      </aside>

      {/* Mobile Sidebar Drawer */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 flex bg-black/40 backdrop-blur-xs lg:hidden"
          onClick={() => setMobileOpen(false)}
        >
          <aside
            className="w-60 border-r border-neutral-200 bg-white p-4"
            onClick={(e) => e.stopPropagation()}
          >
            {renderNav(true)}
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 flex flex-wrap items-center justify-between gap-3 border-b border-neutral-200 bg-white/90 px-4 py-3 backdrop-blur-md sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="rounded-lg border border-neutral-200 p-2 text-neutral-600 hover:bg-neutral-100 hover:text-neutral-950 lg:hidden"
              aria-label="Open menu"
            >
              <Menu size={18} />
            </button>

            <div className="flex items-center gap-2">
              <label
                htmlFor="project-selector"
                className="hidden text-xs font-medium text-neutral-500 sm:inline"
              >
                Project:
              </label>
              <select
                id="project-selector"
                value={selectedProjectId}
                onChange={(e) => onSelectProject(e.target.value)}
                disabled={projects.length === 0}
                className="max-w-[210px] rounded-lg border border-neutral-200 bg-white px-3 py-1.5 text-sm font-medium text-neutral-950 outline-none transition focus:border-neutral-950 disabled:opacity-50"
              >
                {projects.length === 0 ? (
                  <option value="">No projects yet</option>
                ) : (
                  projects.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))
                )}
              </select>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onRefresh}
              disabled={isRefreshing}
              className="inline-flex items-center gap-1.5 rounded-lg border border-neutral-200 bg-white px-3 py-1.5 text-xs font-medium text-neutral-700 transition hover:bg-neutral-100 hover:text-neutral-950 disabled:opacity-50"
              title="Refresh data"
            >
              <RefreshCw size={14} className={isRefreshing ? 'animate-spin' : ''} />
              <span className="hidden sm:inline">Refresh</span>
            </button>

            <button
              type="button"
              onClick={onOpenNewProject}
              className="inline-flex items-center gap-1.5 rounded-lg border border-neutral-300 bg-white px-3 py-1.5 text-xs font-medium text-neutral-900 transition hover:bg-neutral-100"
            >
              <Plus size={14} />
              <span>Project</span>
            </button>

            <button
              type="button"
              onClick={onOpenNewService}
              disabled={!selectedProjectId}
              className="inline-flex items-center gap-1.5 rounded-lg bg-neutral-950 px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-neutral-800 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Plus size={14} />
              <span>Register API</span>
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6">{children}</main>
      </div>
    </div>
  )
}

export default DashboardLayout
