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
  { id: 'incidents', name: 'Incidents', icon: AlertTriangle, section: 'roadmap', badge: 'Soon' },
  { id: 'comparison', name: 'Contract Diff', icon: GitCompareArrows, section: 'roadmap', badge: 'Soon' },
  { id: 'dependencies', name: 'Dependencies', icon: Network, section: 'roadmap', badge: 'Soon' },
]

function DashboardLayout({
  activeTab,
  onTabChange,
  projects,
  selectedProjectId,
  onSelectProject,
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
      <div className="mb-8 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-cyan-500/15 ring-1 ring-cyan-500/30">
            <ShieldCheck size={20} className="text-cyan-400" />
          </div>
          <div>
            <h1 className="text-base font-bold tracking-tight text-white">API Sentinel</h1>
            <p className="text-[11px] text-slate-500">Health &amp; Contract Monitor</p>
          </div>
        </div>
        {isMobile && (
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
          >
            <X size={18} />
          </button>
        )}
      </div>

      <p className="mb-2.5 px-3 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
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
              className={`flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-left text-sm font-medium transition ${
                isActive
                  ? 'bg-cyan-500/10 text-cyan-400 ring-1 ring-cyan-500/20'
                  : 'text-slate-400 hover:bg-slate-800/70 hover:text-slate-100'
              }`}
            >
              <span className="flex items-center gap-3">
                <Icon size={18} />
                {item.name}
              </span>
            </button>
          )
        })}
      </nav>

      <p className="mb-2.5 mt-7 px-3 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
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
              className={`flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-left text-sm font-medium transition ${
                isActive
                  ? 'bg-slate-800 text-slate-200'
                  : 'text-slate-500 hover:bg-slate-800/50 hover:text-slate-300'
              }`}
            >
              <span className="flex items-center gap-3">
                <Icon size={18} />
                {item.name}
              </span>
              {item.badge && (
                <span className="rounded-md bg-slate-800 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-slate-400">
                  {item.badge}
                </span>
              )}
            </button>
          )
        })}
      </nav>

      <div className="mt-auto pt-6">
        <div className="rounded-xl border border-slate-800/80 bg-slate-900/70 p-3.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400">Backend API</span>
            <span
              className={`inline-flex items-center gap-1.5 text-xs font-medium ${
                backendStatus === 'online'
                  ? 'text-emerald-400'
                  : backendStatus === 'checking'
                  ? 'text-amber-400'
                  : 'text-rose-400'
              }`}
            >
              <span
                className={`h-2 w-2 rounded-full ${
                  backendStatus === 'online'
                    ? 'bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.7)]'
                    : backendStatus === 'checking'
                    ? 'animate-pulse bg-amber-400'
                    : 'bg-rose-400'
                }`}
              />
              {backendStatus === 'online'
                ? 'Connected'
                : backendStatus === 'checking'
                ? 'Checking...'
                : 'Offline'}
            </span>
          </div>
          <p className="mt-1 truncate text-[11px] text-slate-500">
            {backendStatus === 'online'
              ? 'Express + Prisma ready'
              : 'Start backend on port 3000'}
          </p>
        </div>
      </div>
    </div>
  )

  return (
    <div className="flex min-h-screen bg-slate-950 text-slate-100">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-slate-800/80 bg-slate-950/90 p-5 lg:block">
        {renderNav(false)}
      </aside>

      {/* Mobile Sidebar Drawer */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 flex bg-slate-950/80 backdrop-blur-sm lg:hidden"
          onClick={() => setMobileOpen(false)}
        >
          <aside
            className="w-64 border-r border-slate-800 bg-slate-950 p-5"
            onClick={(e) => e.stopPropagation()}
          >
            {renderNav(true)}
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 flex flex-wrap items-center justify-between gap-3 border-b border-slate-800/80 bg-slate-950/85 px-4 py-3.5 backdrop-blur-md sm:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="rounded-lg border border-slate-800 p-2 text-slate-400 hover:bg-slate-800 hover:text-white lg:hidden"
              aria-label="Open menu"
            >
              <Menu size={18} />
            </button>

            <div className="flex items-center gap-2">
              <label htmlFor="project-selector" className="hidden text-xs font-medium text-slate-400 sm:inline">
                Project:
              </label>
              <select
                id="project-selector"
                value={selectedProjectId}
                onChange={(e) => onSelectProject(e.target.value)}
                disabled={projects.length === 0}
                className="max-w-[210px] rounded-lg border border-slate-800 bg-slate-900 px-3 py-1.5 text-sm font-medium text-slate-100 outline-none transition focus:border-cyan-500 disabled:opacity-50"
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

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onRefresh}
              disabled={isRefreshing}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-800 bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-300 transition hover:border-slate-700 hover:bg-slate-800 hover:text-white disabled:opacity-50"
              title="Refresh data"
            >
              <RefreshCw size={14} className={isRefreshing ? 'animate-spin' : ''} />
              <span className="hidden sm:inline">Refresh</span>
            </button>

            <button
              type="button"
              onClick={onOpenNewProject}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:bg-slate-800"
            >
              <Plus size={14} />
              <span>Project</span>
            </button>

            <button
              type="button"
              onClick={onOpenNewService}
              disabled={!selectedProjectId}
              className="inline-flex items-center gap-1.5 rounded-lg bg-cyan-500 px-3.5 py-1.5 text-xs font-semibold text-slate-950 transition hover:bg-cyan-400 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Plus size={14} />
              <span>Register API</span>
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-8">{children}</main>
      </div>
    </div>
  )
}

export default DashboardLayout
