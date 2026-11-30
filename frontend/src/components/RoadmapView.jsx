import { AlertTriangle, GitCompareArrows, Network, Database } from 'lucide-react'

const MODULE_INFO = {
  incidents: {
    title: 'Incidents Management',
    icon: AlertTriangle,
    color: 'text-amber-700',
    bg: 'bg-amber-50 border border-amber-200',
    description:
      'Track OPEN, ACKNOWLEDGED, and RESOLVED incidents automatically triggered by failed or timed-out API checks.',
    schemaModel: 'Incident (severity, status, detectedAt, resolvedAt)',
  },
  comparison: {
    title: 'API Contract Diff & Breaking Changes',
    icon: GitCompareArrows,
    color: 'text-neutral-950',
    bg: 'bg-neutral-100 border border-neutral-200',
    description:
      'Compare OpenAPI / GraphQL contract versions and detect breaking changes like removed endpoints or changed response schemas.',
    schemaModel: 'ApiContract, ContractVersion, BreakingChange',
  },
  dependencies: {
    title: 'Consumer Dependencies',
    icon: Network,
    color: 'text-neutral-950',
    bg: 'bg-neutral-100 border border-neutral-200',
    description:
      'Map which internal or external consumers depend on each API service and endpoint across DEVELOPMENT, STAGING, and PRODUCTION.',
    schemaModel: 'Consumer, Dependency, DependencyEndpoint',
  },
}

function RoadmapView({ tab }) {
  const info = MODULE_INFO[tab] || MODULE_INFO.incidents
  const Icon = info.icon

  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center rounded-2xl border border-dashed border-neutral-300 bg-white px-6 py-16 text-center">
      <div className={`flex h-14 w-14 items-center justify-center rounded-2xl ${info.bg}`}>
        <Icon size={26} className={info.color} />
      </div>

      <span className="mt-4 rounded-full border border-neutral-200 bg-neutral-100 px-3 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-neutral-700">
        UI Integration Pending
      </span>

      <h2 className="mt-3 text-2xl font-bold text-neutral-950">{info.title}</h2>
      <p className="mt-2 max-w-lg text-sm leading-relaxed text-neutral-500">
        {info.description}
      </p>

      <div className="mt-6 inline-flex items-center gap-2 rounded-xl border border-neutral-200 bg-neutral-50 px-4 py-2 text-xs text-neutral-600">
        <Database size={14} className="text-neutral-950" />
        <span>
          Prisma Schema Ready: <code className="font-mono text-neutral-950">{info.schemaModel}</code>
        </span>
      </div>
    </div>
  )
}

export default RoadmapView
