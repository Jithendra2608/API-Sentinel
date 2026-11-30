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
  Trash2,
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
  onDeleteService,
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
      <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-neutral-300 bg-white px-6 py-16 text-center">
        <Server size={32} className="text-neutral-400" />
        <h3 className="mt-4 text-lg font-semibold text-neutral-950">No project selected</h3>
        <p className="mt-1 max-w-md text-sm text-neutral-500">
          Create or select a project from the top bar to register and monitor API services.
        </p>
      </div>
    )
  }

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-neutral-950">API Services</h2>
          <p className="mt-1 text-sm text-neutral-500">
            Registered endpoints for{' '}
            <span className="font-semibold text-neutral-950">{selectedProject.name}</span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {services.length > 0 && (
            <button
              type="button"
              onClick={onRunAllChecks}
              disabled={isRunningAll}
              className="inline-flex items-center gap-2 rounded-xl border border-neutral-300 bg-white px-3.5 py-2 text-sm font-medium text-neutral-900 transition hover:bg-neutral-100 disabled:opacity-50"
            >
              {isRunningAll ? (
                <Loader2 size={15} className="animate-spin" />
              ) : (
                <Play size={15} />
              )}
              <span>Run All Checks</span>
            </button>
          )}

          <button
            type="button"
            onClick={onOpenNewService}
            className="inline-flex items-center gap-2 rounded-xl bg-neutral-950 px-4 py-2 text-sm font-semibold text-white transition hover:bg-neutral-800"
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
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400"
          />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter by service name or URL..."
            className="w-full rounded-xl border border-neutral-200 bg-white py-2 pl-10 pr-4 text-sm text-neutral-950 placeholder-neutral-400 outline-none transition focus:border-neutral-950"
          />
        </div>
      )}

      {/* Services Table / Empty State */}
      {services.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-neutral-300 bg-white px-6 py-16 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-neutral-100 text-neutral-950">
            <Server size={24} />
          </div>
          <h3 className="mt-4 text-lg font-semibold text-neutral-950">No API services registered</h3>
          <p className="mt-1 max-w-md text-sm text-neutral-500">
            Register an API endpoint under{' '}
            <span className="font-medium text-neutral-900">{selectedProject.name}</span> to run
            health checks and track response latency.
          </p>
          <button
            type="button"
            onClick={onOpenNewService}
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-neutral-950 px-4 py-2 text-sm font-semibold text-white transition hover:bg-neutral-800"
          >
            <Plus size={16} />
            Register First API
          </button>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-neutral-200 bg-white">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-neutral-200 bg-neutral-50 text-xs font-semibold uppercase tracking-wider text-neutral-500">
                  <th className="px-5 py-3">Service</th>
                  <th className="px-5 py-3">Target Endpoint</th>
                  <th className="px-5 py-3">Expected</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3">Latency</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-200">
                {filtered.map((svc) => {
                  const check = latestChecks[svc.id]
                  const isChecking = Boolean(checkingIds[svc.id])
                  const fullUrl = `${svc.baseUrl}${svc.healthPath || ''}`

                  return (
                    <tr key={svc.id} className="transition hover:bg-neutral-50">
                      <td className="px-5 py-3.5">
                        <div className="font-semibold text-neutral-950">{svc.name}</div>
                        {svc.description && (
                          <div className="mt-0.5 max-w-xs truncate text-xs text-neutral-500">
                            {svc.description}
                          </div>
                        )}
                      </td>

                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-2">
                          <MethodBadge method={svc.httpMethod} />
                          <span className="max-w-xs truncate font-mono text-xs text-neutral-600">
                            {fullUrl}
                          </span>
                        </div>
                      </td>

                      <td className="px-5 py-3.5 font-mono text-xs text-neutral-600">
                        HTTP {svc.expectedStatus}
                      </td>

                      <td className="px-5 py-3.5">
                        <div className="flex flex-col items-start gap-1">
                          <StatusBadge status={check?.status} />
                          {check?.statusCode && (
                            <span className="font-mono text-[11px] text-neutral-400">
                              Code {check.statusCode}
                            </span>
                          )}
                        </div>
                      </td>

                      <td className="px-5 py-3.5">
                        {check?.responseTimeMs != null ? (
                          <span className="inline-flex items-center gap-1 font-mono text-xs text-neutral-800">
                            <Clock size={12} className="text-neutral-400" />
                            {check.responseTimeMs} ms
                          </span>
                        ) : (
                          <span className="text-xs text-neutral-400">—</span>
                        )}
                      </td>

                      <td className="px-5 py-3.5 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setDetailService(svc)}
                            className="inline-flex items-center gap-1 rounded-lg border border-neutral-200 bg-white px-2.5 py-1.5 text-xs font-medium text-neutral-700 transition hover:bg-neutral-100 hover:text-neutral-950"
                            title="View service details"
                          >
                            <Eye size={13} />
                            <span>Details</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => onRunCheck(svc.id)}
                            disabled={isChecking}
                            className="inline-flex items-center gap-1.5 rounded-lg bg-neutral-950 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-neutral-800 disabled:opacity-50"
                          >
                            {isChecking ? (
                              <Loader2 size={13} className="animate-spin" />
                            ) : (
                              <Play size={13} />
                            )}
                            <span>{isChecking ? 'Checking...' : 'Run Check'}</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => onDeleteService(svc)}
                            className="rounded-lg p-1.5 text-neutral-400 transition hover:bg-rose-50 hover:text-rose-600"
                            title="Delete service"
                          >
                            <Trash2 size={14} />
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
              <div className="rounded-xl border border-neutral-200 bg-neutral-50 p-3">
                <p className="text-[11px] uppercase tracking-wider text-neutral-400">Method</p>
                <div className="mt-1">
                  <MethodBadge method={detailService.httpMethod} />
                </div>
              </div>
              <div className="rounded-xl border border-neutral-200 bg-neutral-50 p-3">
                <p className="text-[11px] uppercase tracking-wider text-neutral-400">Expected</p>
                <p className="mt-1 font-mono text-sm font-semibold text-neutral-950">
                  {detailService.expectedStatus}
                </p>
              </div>
              <div className="rounded-xl border border-neutral-200 bg-neutral-50 p-3">
                <p className="text-[11px] uppercase tracking-wider text-neutral-400">Interval</p>
                <p className="mt-1 font-mono text-sm font-semibold text-neutral-950">
                  {detailService.checkIntervalSec}s
                </p>
              </div>
              <div className="rounded-xl border border-neutral-200 bg-neutral-50 p-3">
                <p className="text-[11px] uppercase tracking-wider text-neutral-400">Timeout</p>
                <p className="mt-1 font-mono text-sm font-semibold text-neutral-950">
                  {detailService.timeoutMs}ms
                </p>
              </div>
            </div>

            {detailService.description && (
              <div className="rounded-xl border border-neutral-200 bg-neutral-50 p-3.5 text-sm text-neutral-700">
                {detailService.description}
              </div>
            )}

            <div>
              <div className="mb-2.5 flex items-center justify-between">
                <h4 className="text-sm font-semibold text-neutral-950">Recent Health Checks</h4>
                <a
                  href={`${detailService.baseUrl}${detailService.healthPath}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-medium text-neutral-900 underline underline-offset-2 hover:text-neutral-600"
                >
                  Open URL <ExternalLink size={12} />
                </a>
              </div>

              {(checkHistory[detailService.id] || []).length === 0 ? (
                <div className="rounded-xl border border-dashed border-neutral-200 p-6 text-center text-xs text-neutral-500">
                  No checks recorded yet. Click &ldquo;Run Check&rdquo; to test this endpoint.
                </div>
              ) : (
                <div className="max-h-56 space-y-2 overflow-y-auto pr-1">
                  {(checkHistory[detailService.id] || []).map((c) => (
                    <div
                      key={c.id}
                      className="flex items-center justify-between rounded-xl border border-neutral-200 bg-neutral-50 px-3.5 py-2.5 text-xs"
                    >
                      <div className="flex items-center gap-3">
                        <StatusBadge status={c.status} />
                        <span className="font-mono text-neutral-700">
                          {c.statusCode ? `HTTP ${c.statusCode}` : 'No status'}
                        </span>
                        {c.errorMessage && (
                          <span className="max-w-[220px] truncate text-rose-600" title={c.errorMessage}>
                            {c.errorMessage}
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-3 text-neutral-500">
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
