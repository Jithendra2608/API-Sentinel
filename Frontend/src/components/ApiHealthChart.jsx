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
    { name: 'Failed', value: failureCount, color: '#ef4444' },
    { name: 'Timeout', value: timeoutCount, color: '#f59e0b' },
  ].filter((d) => d.value > 0)

  const latencyData = checkEntries.map((i) => ({
    name: i.service.name.length > 14 ? `${i.service.name.slice(0, 14)}…` : i.service.name,
    latency: i.check.responseTimeMs ?? 0,
    status: i.check.status,
  }))

  const hasData = checkEntries.length > 0

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
      {/* Health Distribution */}
      <div className="rounded-2xl border border-neutral-200 bg-white p-5">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-semibold text-neutral-950">API Health Distribution</h3>
            <p className="text-xs text-neutral-500">Latest status across monitored endpoints</p>
          </div>
        </div>

        {!hasData ? (
          <div className="mt-4 flex h-48 flex-col items-center justify-center rounded-xl border border-dashed border-neutral-200 bg-neutral-50 text-center">
            <Activity size={24} className="text-neutral-400" />
            <p className="mt-2 text-sm font-medium text-neutral-700">No health checks run yet</p>
            <p className="mt-0.5 max-w-xs text-xs text-neutral-500">
              Click &ldquo;Run Check&rdquo; on any endpoint to see live health metrics.
            </p>
          </div>
        ) : (
          <div className="mt-3 h-52 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={78}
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
                    backgroundColor: '#ffffff',
                    borderColor: '#e5e5e5',
                    borderRadius: '0.75rem',
                    color: '#0a0a0a',
                    fontSize: '12px',
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '12px', color: '#525252' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      {/* Response Time Bar Chart */}
      <div className="rounded-2xl border border-neutral-200 bg-white p-5">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-semibold text-neutral-950">Response Latency (ms)</h3>
            <p className="text-xs text-neutral-500">Round-trip time from latest check</p>
          </div>
        </div>

        {!hasData ? (
          <div className="mt-4 flex h-48 flex-col items-center justify-center rounded-xl border border-dashed border-neutral-200 bg-neutral-50 text-center">
            <Activity size={24} className="text-neutral-400" />
            <p className="mt-2 text-sm font-medium text-neutral-700">Waiting for latency data</p>
            <p className="mt-0.5 max-w-xs text-xs text-neutral-500">
              Trigger a check to compare response times across your services.
            </p>
          </div>
        ) : (
          <div className="mt-3 h-52 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={latencyData} margin={{ top: 10, right: 10, left: -15, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e5e5" vertical={false} />
                <XAxis
                  dataKey="name"
                  tick={{ fill: '#525252', fontSize: 11 }}
                  axisLine={{ stroke: '#e5e5e5' }}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fill: '#525252', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                  unit="ms"
                />
                <Tooltip
                  cursor={{ fill: 'rgba(10, 10, 10, 0.04)' }}
                  contentStyle={{
                    backgroundColor: '#ffffff',
                    borderColor: '#e5e5e5',
                    borderRadius: '0.75rem',
                    color: '#0a0a0a',
                    fontSize: '12px',
                  }}
                  formatter={(value) => [`${value} ms`, 'Response Time']}
                />
                <Bar dataKey="latency" radius={[6, 6, 0, 0]} maxBarSize={40}>
                  {latencyData.map((entry, idx) => (
                    <Cell
                      key={`${entry.name}-${idx}`}
                      fill={
                        entry.status === 'SUCCESS'
                          ? '#0a0a0a'
                          : entry.status === 'TIMEOUT'
                          ? '#f59e0b'
                          : '#ef4444'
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
