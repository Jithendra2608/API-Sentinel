import {
  FolderKanban,
  Server,
  CheckCircle2,
  XCircle,
} from 'lucide-react'

function DashboardStats({ projectCount, serviceCount, latestChecks }) {
  const checkValues = Object.values(latestChecks || {})
  const healthyCount = checkValues.filter((c) => c.status === 'SUCCESS').length
  const failedCount = checkValues.filter(
    (c) => c.status === 'FAILURE' || c.status === 'TIMEOUT'
  ).length

  const stats = [
    {
      title: 'Total Projects',
      value: projectCount,
      subtitle: 'Organized workspaces',
      icon: FolderKanban,
      color: 'text-cyan-400',
      bg: 'bg-cyan-500/10 ring-1 ring-cyan-500/20',
    },
    {
      title: 'Registered APIs',
      value: serviceCount,
      subtitle: 'In selected project',
      icon: Server,
      color: 'text-blue-400',
      bg: 'bg-blue-500/10 ring-1 ring-blue-500/20',
    },
    {
      title: 'Healthy APIs',
      value: healthyCount,
      subtitle: checkValues.length ? 'Latest check passed' : 'Run a check to measure',
      icon: CheckCircle2,
      color: 'text-emerald-400',
      bg: 'bg-emerald-500/10 ring-1 ring-emerald-500/20',
    },
    {
      title: 'Failing / Timeout',
      value: failedCount,
      subtitle: checkValues.length ? 'Needs attention' : 'No failures recorded',
      icon: XCircle,
      color: 'text-rose-400',
      bg: 'bg-rose-500/10 ring-1 ring-rose-500/20',
    },
  ]

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {stats.map((stat) => {
        const Icon = stat.icon
        return (
          <div
            key={stat.title}
            className="rounded-2xl border border-slate-800/80 bg-slate-900/70 p-5 transition hover:border-slate-700/80"
          >
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-slate-400">{stat.title}</p>
              <div className={`rounded-xl p-2.5 ${stat.bg}`}>
                <Icon size={18} className={stat.color} />
              </div>
            </div>
            <h3 className="mt-3 text-3xl font-bold tracking-tight text-white">
              {stat.value}
            </h3>
            <p className="mt-1 text-xs text-slate-500">{stat.subtitle}</p>
          </div>
        )
      })}
    </div>
  )
}

export default DashboardStats
