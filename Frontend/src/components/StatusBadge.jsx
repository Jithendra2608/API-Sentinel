export function StatusBadge({ status }) {
  const styles = {
    SUCCESS: 'border-emerald-200 bg-emerald-50 text-emerald-700',
    FAILURE: 'border-rose-200 bg-rose-50 text-rose-700',
    TIMEOUT: 'border-amber-200 bg-amber-50 text-amber-700',
    UNCHECKED: 'border-neutral-200 bg-neutral-100 text-neutral-600',
  }

  const dots = {
    SUCCESS: 'bg-emerald-600',
    FAILURE: 'bg-rose-600',
    TIMEOUT: 'bg-amber-600',
    UNCHECKED: 'bg-neutral-400',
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
    GET: 'border-neutral-300 bg-neutral-100 text-neutral-900',
    POST: 'border-emerald-200 bg-emerald-50 text-emerald-800',
    PUT: 'border-amber-200 bg-amber-50 text-amber-800',
    PATCH: 'border-violet-200 bg-violet-50 text-violet-800',
    DELETE: 'border-rose-200 bg-rose-50 text-rose-800',
    HEAD: 'border-neutral-200 bg-neutral-100 text-neutral-700',
    OPTIONS: 'border-neutral-200 bg-neutral-100 text-neutral-700',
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
