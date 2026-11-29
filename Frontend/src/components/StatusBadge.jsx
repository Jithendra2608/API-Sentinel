export function StatusBadge({ status }) {
  const styles = {
    SUCCESS: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-400',
    FAILURE: 'border-rose-500/30 bg-rose-500/10 text-rose-400',
    TIMEOUT: 'border-amber-500/30 bg-amber-500/10 text-amber-400',
    UNCHECKED: 'border-slate-700 bg-slate-800/70 text-slate-400',
  }

  const dots = {
    SUCCESS: 'bg-emerald-400',
    FAILURE: 'bg-rose-400',
    TIMEOUT: 'bg-amber-400',
    UNCHECKED: 'bg-slate-500',
  }

  const label = status || 'UNCHECKED'

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium ${
        styles[label] || styles.UNCHECKED
      }`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${dots[label] || dots.UNCHECKED}`} />
      {label}
    </span>
  )
}

export function MethodBadge({ method = 'GET' }) {
  const styles = {
    GET: 'border-cyan-500/30 bg-cyan-500/10 text-cyan-300',
    POST: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300',
    PUT: 'border-amber-500/30 bg-amber-500/10 text-amber-300',
    PATCH: 'border-violet-500/30 bg-violet-500/10 text-violet-300',
    DELETE: 'border-rose-500/30 bg-rose-500/10 text-rose-300',
    HEAD: 'border-slate-600 bg-slate-800 text-slate-300',
    OPTIONS: 'border-slate-600 bg-slate-800 text-slate-300',
  }

  return (
    <span
      className={`inline-flex items-center rounded-md border px-2 py-0.5 font-mono text-[11px] font-semibold tracking-wide ${
        styles[method] || styles.GET
      }`}
    >
      {method}
    </span>
  )
}
