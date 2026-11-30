import {
  FolderKanban,
  Server,
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react'

function DashboardStats({ projectCount, serviceCount, latestChecks, openIncidentCount }) {
  const checkValues = Object.values(latestChecks || {})
  const healthyCount = checkValues.filter((c) => c.status === 'SUCCESS').length

  const stats = [
    {
      title: 'Total Projects',
      value: projectCount,
      subtitle: 'Active workspaces',
      icon: FolderKanban,
      color: 'text-neutral-950',
      bg: 'bg-neutral-100 border border-neutral-200',
    },
    {
      title: 'Registered APIs',
      value: serviceCount,
      subtitle: 'In selected project',
      icon: Server,
      color: 'text-neutral-950',
      bg: 'bg-neutral-100 border border-neutral-200',
    },
    {
      title: 'Healthy APIs',
      value: healthyCount,
      subtitle: checkValues.length ? 'Latest check passed' : 'No checks run yet',
      icon: CheckCircle2,
      color: 'text-emerald-700',
      bg: 'bg-emerald-50 border border-emerald-200',
    },
    {
      title: 'Open Incidents',
      value: openIncidentCount,
      subtitle: openIncidentCount > 0 ? 'Requires attention' : 'All systems nominal',
      icon: AlertTriangle,
      color: openIncidentCount > 0 ? 'text-rose-700' : 'text-neutral-700',
      bg:
        openIncidentCount > 0
          ? 'bg-rose-50 border border-rose-200'
          : 'bg-neutral-100 border border-neutral-200',
    },
  ]

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {stats.map((stat) => {
        const Icon = stat.icon
        return (
          <div
            key={stat.title}
            className="rounded-2xl border border-neutral-200 bg-white p-4 transition hover:border-neutral-300"
          >
            <div className="flex items-center justify-between">
              <p className="text-xs font-medium text-neutral-500">{stat.title}</p>
              <div className={`rounded-lg p-2 ${stat.bg}`}>
                <Icon size={16} className={stat.color} />
              </div>
            </div>
            <h3 className="mt-2 text-2xl font-bold tracking-tight text-neutral-950">
              {stat.value}
            </h3>
            <p className="mt-0.5 text-xs text-neutral-400">{stat.subtitle}</p>
          </div>
        )
      })}
    </div>
  )
}

export default DashboardStats
