import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
  Legend,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
} from 'recharts'
import { Activity } from 'lucide-react'

function ApiHealthChart({ services, latestChecks }) {
  const checkEntries = services
    .map((svc) => ({
      service: svc,
      check: latestChecks[svc.id],
    }))
    .filter((item) => Boolean(item.check))

  const successCount = checkEntries.filter((i) => i.check.status === 'SUCCESS').length
  const failureCount = checkEntries.filter((i) => i.check.status === 'FAILURE').length
  const timeoutCount = checkEntries.filter((i) => i.check.status === 'TIMEOUT').length

  const pieData = [
    { name: 'Healthy', value: successCount, color: '#10b981' },
    { name: 'Failed', value: failureCount, color: '#f43f5e' },
    { name: 'Timeout', value: timeoutCount, color: '#f59e0b' },
  ].filter((d) => d.value > 0)

  const latencyData = checkEntries.map((i) => ({
    name: i.service.name.length > 14 ? `${i.service.name.slice(0, 14)}…` : i.service.name,
    latency: i.check.responseTimeMs ?? 0,
    status: i.check.status,
  }))

  const hasData = checkEntries.length > 0

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
      {/* Health Distribution */}
      <div className="rounded-2xl border border-slate-800/80 bg-slate-900/70 p-6">
        <h3 className="text-base font-semibold text-white">API Health Distribution</h3>
        <p className="mt-0.5 text-sm text-slate-400">
          Latest check status across registered endpoints
        </p>

        {!hasData ? (
          <div className="mt-6 flex h-64 flex-col items-center justify-center rounded-xl border border-dashed border-slate-800 bg-slate-950/40 text-center">
            <Activity size={28} className="text-slate-600" />
            <p className="mt-3 text-sm font-medium text-slate-400">No health checks run yet</p>
            <p className="mt-1 max-w-xs text-xs text-slate-500">
              Click &ldquo;Run Check&rdquo; on any registered API service to see live health metrics.
            </p>
          </div>
        ) : (
          <div className="mt-4 h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={58}
                  outerRadius={90}
                  paddingAngle={4}
                  dataKey="value"
                  nameKey="name"
                >
                  {pieData.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} stroke="transparent" />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    borderColor: '#1e293b',
                    borderRadius: '0.75rem',
                    color: '#f8fafc',
                    fontSize: '12px',
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '12px', color: '#94a3b8' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      {/* Response Time Bar Chart */}
      <div className="rounded-2xl border border-slate-800/80 bg-slate-900/70 p-6">
        <h3 className="text-base font-semibold text-white">Response Latency (ms)</h3>
        <p className="mt-0.5 text-sm text-slate-400">
          Measured round-trip time from the latest check
        </p>

        {!hasData ? (
          <div className="mt-6 flex h-64 flex-col items-center justify-center rounded-xl border border-dashed border-slate-800 bg-slate-950/40 text-center">
            <Activity size={28} className="text-slate-600" />
            <p className="mt-3 text-sm font-medium text-slate-400">Waiting for latency data</p>
            <p className="mt-1 max-w-xs text-xs text-slate-500">
              Trigger a health check to compare response times across your services.
            </p>
          </div>
        ) : (
          <div className="mt-4 h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={latencyData} margin={{ top: 10, right: 10, left: -15, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                <XAxis
                  dataKey="name"
                  tick={{ fill: '#94a3b8', fontSize: 11 }}
                  axisLine={{ stroke: '#1e293b' }}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fill: '#94a3b8', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                  unit="ms"
                />
                <Tooltip
                  cursor={{ fill: 'rgba(148, 163, 184, 0.06)' }}
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    borderColor: '#1e293b',
                    borderRadius: '0.75rem',
                    color: '#f8fafc',
                    fontSize: '12px',
                  }}
                  formatter={(value) => [`${value} ms`, 'Response Time']}
                />
                <Bar dataKey="latency" radius={[6, 6, 0, 0]} maxBarSize={44}>
                  {latencyData.map((entry, idx) => (
                    <Cell
                      key={`${entry.name}-${idx}`}
                      fill={
                        entry.status === 'SUCCESS'
                          ? '#06b6d4'
                          : entry.status === 'TIMEOUT'
                          ? '#f59e0b'
                          : '#f43f5e'
                      }
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>
    </div>
  )
}

export default ApiHealthChart
