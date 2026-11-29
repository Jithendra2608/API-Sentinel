import { useState } from 'react'
import {
  Play,
  Plus,
  Search,
  Server,
  Clock,
  ExternalLink,
  Loader2,
  Eye,
} from 'lucide-react'
import { MethodBadge, StatusBadge } from './StatusBadge'
import Modal from './Modal'

function ServicesView({
  selectedProject,
  services,
  latestChecks,
  checkHistory,
  checkingIds,
  onRunCheck,
  onRunAllChecks,
  onOpenNewService,
  isRunningAll,
}) {
  const [query, setQuery] = useState('')
  const [detailService, setDetailService] = useState(null)

  const filtered = services.filter((svc) => {
    const q = query.trim().toLowerCase()
    if (!q) return true
    return (
      svc.name.toLowerCase().includes(q) ||
      svc.baseUrl.toLowerCase().includes(q) ||
      (svc.healthPath || '').toLowerCase().includes(q)
    )
  })

  if (!selectedProject) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-800 bg-slate-900/40 px-6 py-16 text-center">
        <Server size={32} className="text-slate-600" />
        <h3 className="mt-4 text-lg font-semibold text-white">No project selected</h3>
        <p className="mt-1 max-w-md text-sm text-slate-400">
          Create or select a project from the top bar to register and monitor API services.
        </p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-white">API Services</h2>
          <p className="mt-1 text-sm text-slate-400">
            Registered endpoints for{' '}
            <span className="font-medium text-cyan-400">{selectedProject.name}</span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {services.length > 0 && (
            <button
              type="button"
              onClick={onRunAllChecks}
              disabled={isRunningAll}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2 text-sm font-medium text-slate-200 transition hover:bg-slate-800 disabled:opacity-50"
            >
              {isRunningAll ? (
                <Loader2 size={15} className="animate-spin text-cyan-400" />
              ) : (
                <Play size={15} className="text-cyan-400" />
              )}
              <span>Run All Checks</span>
            </button>
          )}

          <button
            type="button"
            onClick={onOpenNewService}
            className="inline-flex items-center gap-2 rounded-xl bg-cyan-500 px-4 py-2 text-sm font-semibold text-slate-950 transition hover:bg-cyan-400"
          >
            <Plus size={16} />
            Register API
          </button>
        </div>
      </div>

      {/* Search Bar */}
      {services.length > 0 && (
        <div className="relative max-w-md">
          <Search
            size={16}
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500"
          />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter by service name or URL..."
            className="w-full rounded-xl border border-slate-800 bg-slate-900/80 py-2 pl-10 pr-4 text-sm text-slate-100 placeholder-slate-500 outline-none transition focus:border-cyan-500"
          />
        </div>
      )}

      {/* Services Table / Empty State */}
      {services.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-800 bg-slate-900/40 px-6 py-16 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-cyan-500/10 text-cyan-400">
            <Server size={24} />
          </div>
          <h3 className="mt-4 text-lg font-semibold text-white">No API services registered</h3>
          <p className="mt-1 max-w-md text-sm text-slate-400">
            Register an API endpoint under <span className="text-slate-200">{selectedProject.name}</span> to run health checks and track response latency.
          </p>
          <button
            type="button"
            onClick={onOpenNewService}
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-cyan-500 px-4 py-2 text-sm font-semibold text-slate-950 transition hover:bg-cyan-400"
          >
            <Plus size={16} />
            Register First API
          </button>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-slate-800/80 bg-slate-900/70">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-800/80 bg-slate-950/40 text-xs font-semibold uppercase tracking-wider text-slate-400">
                  <th className="px-5 py-3.5">Service</th>
                  <th className="px-5 py-3.5">Target Endpoint</th>
                  <th className="px-5 py-3.5">Expected</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5">Latency</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {filtered.map((svc) => {
                  const check = latestChecks[svc.id]
                  const isChecking = Boolean(checkingIds[svc.id])
                  const fullUrl = `${svc.baseUrl}${svc.healthPath || ''}`

                  return (
                    <tr key={svc.id} className="transition hover:bg-slate-800/30">
                      <td className="px-5 py-4">
                        <div className="font-semibold text-white">{svc.name}</div>
                        {svc.description && (
                          <div className="mt-0.5 max-w-xs truncate text-xs text-slate-400">
                            {svc.description}
                          </div>
                        )}
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex items-center gap-2">
                          <MethodBadge method={svc.httpMethod} />
                          <span className="max-w-xs truncate font-mono text-xs text-slate-300">
                            {fullUrl}
                          </span>
                        </div>
                      </td>

                      <td className="px-5 py-4 font-mono text-xs text-slate-300">
                        HTTP {svc.expectedStatus}
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex flex-col items-start gap-1">
                          <StatusBadge status={check?.status} />
                          {check?.statusCode && (
                            <span className="font-mono text-[11px] text-slate-500">
                              Code {check.statusCode}
                            </span>
                          )}
                        </div>
                      </td>

                      <td className="px-5 py-4">
                        {check?.responseTimeMs != null ? (
                          <span className="inline-flex items-center gap-1 font-mono text-xs text-slate-200">
                            <Clock size={12} className="text-slate-500" />
                            {check.responseTimeMs} ms
                          </span>
                        ) : (
                          <span className="text-xs text-slate-500">—</span>
                        )}
                      </td>

                      <td className="px-5 py-4 text-right">
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setDetailService(svc)}
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs font-medium text-slate-300 transition hover:bg-slate-800 hover:text-white"
                            title="View service details"
                          >
                            <Eye size={13} />
                            <span>Details</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => onRunCheck(svc.id)}
                            disabled={isChecking}
                            className="inline-flex items-center gap-1.5 rounded-lg bg-cyan-500/15 px-3 py-1.5 text-xs font-semibold text-cyan-300 ring-1 ring-cyan-500/30 transition hover:bg-cyan-500/25 disabled:opacity-50"
                          >
                            {isChecking ? (
                              <Loader2 size={13} className="animate-spin" />
                            ) : (
                              <Play size={13} />
                            )}
                            <span>{isChecking ? 'Checking...' : 'Run Check'}</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Service Detail Modal */}
      <Modal
        isOpen={Boolean(detailService)}
        onClose={() => setDetailService(null)}
        title={detailService?.name || ''}
        subtitle={detailService ? `${detailService.baseUrl}${detailService.healthPath}` : ''}
        maxWidth="max-w-2xl"
      >
        {detailService && (
          <div className="space-y-5">
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-3">
                <p className="text-[11px] uppercase tracking-wider text-slate-500">Method</p>
                <div className="mt-1">
                  <MethodBadge method={detailService.httpMethod} />
                </div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-3">
                <p className="text-[11px] uppercase tracking-wider text-slate-500">Expected</p>
                <p className="mt-1 font-mono text-sm font-semibold text-white">
                  {detailService.expectedStatus}
                </p>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-3">
                <p className="text-[11px] uppercase tracking-wider text-slate-500">Interval</p>
                <p className="mt-1 font-mono text-sm font-semibold text-white">
                  {detailService.checkIntervalSec}s
                </p>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-3">
                <p className="text-[11px] uppercase tracking-wider text-slate-500">Timeout</p>
                <p className="mt-1 font-mono text-sm font-semibold text-white">
                  {detailService.timeoutMs}ms
                </p>
              </div>
            </div>

            {detailService.description && (
              <div className="rounded-xl border border-slate-800 bg-slate-950/40 p-3.5 text-sm text-slate-300">
                {detailService.description}
              </div>
            )}

            <div>
              <div className="mb-2.5 flex items-center justify-between">
                <h4 className="text-sm font-semibold text-white">Recent Health Checks</h4>
                <a
                  href={`${detailService.baseUrl}${detailService.healthPath}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-xs text-cyan-400 hover:underline"
                >
                  Open URL <ExternalLink size={12} />
                </a>
              </div>

              {(checkHistory[detailService.id] || []).length === 0 ? (
                <div className="rounded-xl border border-dashed border-slate-800 p-6 text-center text-xs text-slate-500">
                  No checks recorded in this session yet. Click &ldquo;Run Check&rdquo; to test this endpoint.
                </div>
              ) : (
                <div className="max-h-56 space-y-2 overflow-y-auto pr-1">
                  {(checkHistory[detailService.id] || []).map((c) => (
                    <div
                      key={c.id}
                      className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-950/60 px-3.5 py-2.5 text-xs"
                    >
                      <div className="flex items-center gap-3">
                        <StatusBadge status={c.status} />
                        <span className="font-mono text-slate-300">
                          {c.statusCode ? `HTTP ${c.statusCode}` : 'No status'}
                        </span>
                        {c.errorMessage && (
                          <span className="max-w-[220px] truncate text-rose-400" title={c.errorMessage}>
                            {c.errorMessage}
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-3 text-slate-400">
                        <span className="font-mono">{c.responseTimeMs ?? 0} ms</span>
                        <span>{new Date(c.checkedAt).toLocaleTimeString()}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}

export default ServicesView
