import { useState } from 'react'
import { AlertTriangle, CheckCircle2, Clock, ShieldAlert } from 'lucide-react'

function IncidentStatusPill({ status }) {
  const styles = {
    OPEN: 'border-rose-200 bg-rose-50 text-rose-700',
    ACKNOWLEDGED: 'border-amber-200 bg-amber-50 text-amber-700',
    RESOLVED: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  }
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
        styles[status] || styles.OPEN
      }`}
    >
      {status}
    </span>
  )
}

function SeverityPill({ severity }) {
  const styles = {
    CRITICAL: 'bg-neutral-950 text-white',
    HIGH: 'bg-rose-100 text-rose-800',
    MEDIUM: 'bg-amber-100 text-amber-800',
    LOW: 'bg-neutral-100 text-neutral-700',
  }
  return (
    <span
      className={`inline-flex items-center rounded-md px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide ${
        styles[severity] || styles.MEDIUM
      }`}
    >
      {severity}
    </span>
  )
}

function IncidentsView({ incidents, onUpdateStatus, updatingId }) {
  const [filter, setFilter] = useState('ALL')

  const filtered = incidents.filter((inc) =>
    filter === 'ALL' ? true : inc.status === filter
  )

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-neutral-950">Incidents</h2>
          <p className="mt-1 text-sm text-neutral-500">
            Automatically opened on failed or timed-out health checks and resolved on recovery.
          </p>
        </div>

        <div className="flex items-center gap-1.5 rounded-xl border border-neutral-200 bg-white p-1">
          {['ALL', 'OPEN', 'ACKNOWLEDGED', 'RESOLVED'].map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setFilter(tab)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                filter === tab
                  ? 'bg-neutral-950 text-white'
                  : 'text-neutral-600 hover:bg-neutral-100 hover:text-neutral-950'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-neutral-300 bg-white px-6 py-14 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-neutral-100 text-neutral-950">
            <ShieldAlert size={22} />
          </div>
          <h3 className="mt-4 text-base font-semibold text-neutral-950">
            {filter === 'ALL' ? 'No incidents recorded' : `No ${filter.toLowerCase()} incidents`}
          </h3>
          <p className="mt-1 max-w-md text-sm text-neutral-500">
            When any registered API fails or times out, an incident will appear here automatically.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((inc) => {
            const isUpdating = updatingId === inc.id
            return (
              <div
                key={inc.id}
                className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-neutral-200 bg-white p-4 transition hover:border-neutral-300"
              >
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <AlertTriangle
                      size={15}
                      className={
                        inc.status === 'RESOLVED' ? 'text-emerald-600' : 'text-rose-600'
                      }
                    />
                    <span className="font-semibold text-neutral-950">{inc.title}</span>
                    <SeverityPill severity={inc.severity} />
                    <IncidentStatusPill status={inc.status} />
                  </div>

                  {inc.description && (
                    <p className="text-xs text-neutral-600">{inc.description}</p>
                  )}

                  <div className="flex flex-wrap items-center gap-3 text-[11px] text-neutral-400">
                    {inc.apiService && (
                      <span className="font-mono text-neutral-500">
                        {inc.apiService.baseUrl}
                        {inc.apiService.healthPath}
                      </span>
                    )}
                    <span className="inline-flex items-center gap-1">
                      <Clock size={11} />
                      Detected {new Date(inc.detectedAt).toLocaleString()}
                    </span>
                    {inc.resolvedAt && (
                      <span className="inline-flex items-center gap-1 text-emerald-700">
                        <CheckCircle2 size={11} />
                        Resolved {new Date(inc.resolvedAt).toLocaleString()}
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {inc.status === 'OPEN' && (
                    <button
                      type="button"
                      disabled={isUpdating}
                      onClick={() => onUpdateStatus(inc.id, 'ACKNOWLEDGED')}
                      className="rounded-lg border border-neutral-300 bg-white px-3 py-1.5 text-xs font-medium text-neutral-900 transition hover:bg-neutral-100 disabled:opacity-50"
                    >
                      Acknowledge
                    </button>
                  )}
                  {inc.status !== 'RESOLVED' && (
                    <button
                      type="button"
                      disabled={isUpdating}
                      onClick={() => onUpdateStatus(inc.id, 'RESOLVED')}
                      className="rounded-lg bg-neutral-950 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-neutral-800 disabled:opacity-50"
                    >
                      Resolve
                    </button>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

export default IncidentsView
