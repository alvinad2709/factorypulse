import {
  Activity,
  Cpu,
  PackageCheck,
  Users,
  AlertTriangle,
  Flame,
  Wrench,
  ShieldAlert,
  ClipboardList,
  UserCheck,
  CheckCircle2,
  Bell,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { useFactory } from '../context/FactoryContext';

const STATUS_BADGE_STYLES = {
  Operating: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20',
  Active: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20',
  Completed: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20',
  Low: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20',
  Idle: 'text-amber-400 bg-amber-500/10 border-amber-500/20',
  'On Break': 'text-amber-400 bg-amber-500/10 border-amber-500/20',
  Medium: 'text-amber-400 bg-amber-500/10 border-amber-500/20',
  Fault: 'text-rose-400 bg-rose-500/10 border-rose-500/20',
  Delayed: 'text-rose-400 bg-rose-500/10 border-rose-500/20',
  Critical: 'text-rose-400 bg-rose-500/10 border-rose-500/20',
};

const FLEET_COLORS = {
  Operating: '#10b981',
  Idle: '#f59e0b',
  Fault: '#f43f5e',
};

const DARK_TOOLTIP_STYLE = {
  backgroundColor: '#14171d',
  borderColor: '#1f242d',
  borderRadius: '0.5rem',
  color: '#f3f4f6',
  fontSize: '12px',
};

function StatusBadge({ label }) {
  const classes =
    STATUS_BADGE_STYLES[label] || 'text-[#9ca3af] bg-[#1a1e26] border-[#1f242d]';
  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded-md text-xs font-medium border ${classes}`}
    >
      {label}
    </span>
  );
}

export default function Overview() {
  const {
    workers,
    machines,
    productionOrders,
    maintenanceTasks,
    safetyIncidents,
    alerts,
    acknowledgeAlert,
  } = useFactory();

  // Row 1 KPI calculations
  const avgUtilization = machines.length
    ? Math.round(machines.reduce((sum, m) => sum + m.utilization, 0) / machines.length)
    : 0;

  const operatingCount = machines.filter((m) => m.status === 'Operating').length;
  const idleCount = machines.filter((m) => m.status === 'Idle').length;
  const faultCount = machines.filter((m) => m.status === 'Fault').length;

  const totalCompleted = productionOrders.reduce((sum, o) => sum + o.completedUnits, 0);
  const totalTarget = productionOrders.reduce((sum, o) => sum + o.targetUnits, 0);
  const productionPct = totalTarget > 0 ? Math.min(100, Math.round((totalCompleted / totalTarget) * 100)) : 0;

  const activeWorkers = workers.filter((w) => w.status === 'Active');
  const unassignedActiveWorkers = activeWorkers.filter((w) => w.assignedMachineId === null);

  // Row 2 Live Floor-Question Tiles
  const bottleneckMachine = machines.length
    ? [...machines].sort((a, b) => {
        if (a.status === 'Fault' && b.status !== 'Fault') return -1;
        if (b.status === 'Fault' && a.status !== 'Fault') return 1;
        return b.downtimeMinutes - a.downtimeMinutes;
      })[0]
    : null;

  const peakThermalMachine = machines.length
    ? [...machines].sort((a, b) => b.temperature - a.temperature)[0]
    : null;

  const nextMaintenance = maintenanceTasks.find((t) => !t.completed) || null;
  const unresolvedIncidents = safetyIncidents.filter((s) => !s.resolved);

  const inProgressOrdersCount = productionOrders.filter((o) => o.status === 'In Progress').length;
  const delayedOrdersCount = productionOrders.filter((o) => o.status === 'Delayed').length;

  // Row 3 Charts Data
  const productionChartData = productionOrders.map((order) => ({
    id: order.id,
    name: order.productName,
    targetUnits: order.targetUnits,
    completedUnits: order.completedUnits,
  }));

  const fleetPieData = [
    { name: 'Operating', value: operatingCount },
    { name: 'Idle', value: idleCount },
    { name: 'Fault', value: faultCount },
  ].filter((d) => d.value > 0);

  // Row 4 Live Alerts & Machine Floor Monitor
  const unacknowledgedAlerts = alerts.filter((a) => !a.acknowledged);

  const getAssignedOperators = (machineId) =>
    workers.filter((w) => w.assignedMachineId === machineId);

  return (
    <div className="space-y-6">
      {/* Row 1 — 4 Top KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="bg-[#14171d] border border-[#1f242d] rounded-xl p-5">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-medium uppercase tracking-wider text-[#9ca3af]">
              Fleet OEE / Utilization
            </span>
            <span className="p-2 rounded-lg bg-[#f97316]/10 text-[#f97316]">
              <Activity className="w-4 h-4" />
            </span>
          </div>
          <div className="text-2xl font-bold text-[#f3f4f6]">{avgUtilization}%</div>
          <p className="text-xs text-[#9ca3af] mt-1">
            Avg utilization across {machines.length} machines
          </p>
        </div>

        <div className="bg-[#14171d] border border-[#1f242d] rounded-xl p-5">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-medium uppercase tracking-wider text-[#9ca3af]">
              Active Machines
            </span>
            <span className="p-2 rounded-lg bg-emerald-500/10 text-emerald-400">
              <Cpu className="w-4 h-4" />
            </span>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-2xl font-bold text-[#f3f4f6]">
              {operatingCount} / {machines.length}
            </span>
            {faultCount > 0 && <StatusBadge label={`${faultCount} Fault`} />}
          </div>
          <p className="text-xs text-[#9ca3af] mt-1">
            {idleCount} idle • {faultCount} in fault
          </p>
        </div>

        <div className="bg-[#14171d] border border-[#1f242d] rounded-xl p-5">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-medium uppercase tracking-wider text-[#9ca3af]">
              Shift Production Output
            </span>
            <span className="p-2 rounded-lg bg-[#f97316]/10 text-[#f97316]">
              <PackageCheck className="w-4 h-4" />
            </span>
          </div>
          <div className="flex items-baseline justify-between">
            <span className="text-2xl font-bold text-[#f3f4f6]">
              {totalCompleted.toLocaleString()}
            </span>
            <span className="text-xs text-[#9ca3af]">
              / {totalTarget.toLocaleString()} units ({productionPct}%)
            </span>
          </div>
          <div className="w-full h-2 bg-[#1a1e26] rounded-full overflow-hidden mt-3">
            <div
              className="h-full bg-[#f97316] rounded-full transition-all duration-300"
              style={{ width: `${productionPct}%` }}
            />
          </div>
        </div>

        <div className="bg-[#14171d] border border-[#1f242d] rounded-xl p-5">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-medium uppercase tracking-wider text-[#9ca3af]">
              Workforce On-Shift
            </span>
            <span className="p-2 rounded-lg bg-emerald-500/10 text-emerald-400">
              <Users className="w-4 h-4" />
            </span>
          </div>
          <div className="text-2xl font-bold text-[#f3f4f6]">
            {activeWorkers.length} / {workers.length}
          </div>
          <p className="text-xs text-[#9ca3af] mt-1">
            {unassignedActiveWorkers.length} unassigned active operator
            {unassignedActiveWorkers.length === 1 ? '' : 's'}
          </p>
        </div>
      </div>

      {/* Row 2 — 6 Live Floor-Question Status Tiles (3x2 grid) */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        <div className="bg-[#14171d] border border-[#1f242d] rounded-xl p-4 flex items-start gap-3.5">
          <div className="p-2.5 rounded-lg bg-rose-500/10 text-rose-400 shrink-0">
            <AlertTriangle className="w-5 h-5" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-[#9ca3af]">Primary Bottleneck</span>
              {bottleneckMachine && <StatusBadge label={bottleneckMachine.status} />}
            </div>
            <p className="text-sm font-semibold text-[#f3f4f6] mt-1 truncate">
              {bottleneckMachine
                ? `${bottleneckMachine.id} — ${bottleneckMachine.name}`
                : 'No machines'}
            </p>
            <p className="text-xs text-[#9ca3af] mt-0.5">
              {bottleneckMachine
                ? `${bottleneckMachine.downtimeMinutes} min downtime • ${bottleneckMachine.line}`
                : 'N/A'}
            </p>
          </div>
        </div>

        <div className="bg-[#14171d] border border-[#1f242d] rounded-xl p-4 flex items-start gap-3.5">
          <div className="p-2.5 rounded-lg bg-[#f97316]/10 text-[#f97316] shrink-0">
            <Flame className="w-5 h-5" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-[#9ca3af]">Peak Thermal Load</span>
              {peakThermalMachine && (
                <span
                  className={`text-xs font-semibold ${
                    peakThermalMachine.temperature > 82 ? 'text-rose-400' : 'text-amber-400'
                  }`}
                >
                  {peakThermalMachine.temperature}°C
                </span>
              )}
            </div>
            <p className="text-sm font-semibold text-[#f3f4f6] mt-1 truncate">
              {peakThermalMachine
                ? `${peakThermalMachine.id} — ${peakThermalMachine.name}`
                : 'No telemetry'}
            </p>
            <p className="text-xs text-[#9ca3af] mt-0.5">
              {peakThermalMachine
                ? `Threshold 82°C • ${peakThermalMachine.line}`
                : 'N/A'}
            </p>
          </div>
        </div>

        <div className="bg-[#14171d] border border-[#1f242d] rounded-xl p-4 flex items-start gap-3.5">
          <div className="p-2.5 rounded-lg bg-amber-500/10 text-amber-400 shrink-0">
            <Wrench className="w-5 h-5" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-[#9ca3af]">Next Maintenance Due</span>
              {nextMaintenance && <StatusBadge label={nextMaintenance.priority} />}
            </div>
            <p className="text-sm font-semibold text-[#f3f4f6] mt-1 truncate">
              {nextMaintenance ? nextMaintenance.title : 'All tasks completed'}
            </p>
            <p className="text-xs text-[#9ca3af] mt-0.5">
              {nextMaintenance
                ? `${nextMaintenance.machineId} • Due ${nextMaintenance.dueDate}`
                : 'Fleet maintenance up to date'}
            </p>
          </div>
        </div>

        <div className="bg-[#14171d] border border-[#1f242d] rounded-xl p-4 flex items-start gap-3.5">
          <div className="p-2.5 rounded-lg bg-rose-500/10 text-rose-400 shrink-0">
            <ShieldAlert className="w-5 h-5" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-[#9ca3af]">Open Safety Incidents</span>
              <StatusBadge
                label={unresolvedIncidents.length > 0 ? 'Critical' : 'Low'}
              />
            </div>
            <p className="text-sm font-semibold text-[#f3f4f6] mt-1">
              {unresolvedIncidents.length} Unresolved Incident
              {unresolvedIncidents.length === 1 ? '' : 's'}
            </p>
            <p className="text-xs text-[#9ca3af] mt-0.5 truncate">
              {unresolvedIncidents[0]
                ? `${unresolvedIncidents[0].location}: ${unresolvedIncidents[0].description}`
                : 'No active safety hazards reported'}
            </p>
          </div>
        </div>

        <div className="bg-[#14171d] border border-[#1f242d] rounded-xl p-4 flex items-start gap-3.5">
          <div className="p-2.5 rounded-lg bg-[#f97316]/10 text-[#f97316] shrink-0">
            <ClipboardList className="w-5 h-5" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-[#9ca3af]">Active Production Orders</span>
              {delayedOrdersCount > 0 && <StatusBadge label={`${delayedOrdersCount} Delayed`} />}
            </div>
            <p className="text-sm font-semibold text-[#f3f4f6] mt-1">
              {inProgressOrdersCount + delayedOrdersCount} Active Batches
            </p>
            <p className="text-xs text-[#9ca3af] mt-0.5">
              {inProgressOrdersCount} In Progress • {delayedOrdersCount} Delayed
            </p>
          </div>
        </div>

        <div className="bg-[#14171d] border border-[#1f242d] rounded-xl p-4 flex items-start gap-3.5">
          <div className="p-2.5 rounded-lg bg-emerald-500/10 text-emerald-400 shrink-0">
            <UserCheck className="w-5 h-5" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-[#9ca3af]">
                Unassigned Active Operators
              </span>
              <span className="text-xs font-semibold text-[#f3f4f6]">
                {unassignedActiveWorkers.length}
              </span>
            </div>
            <p className="text-sm font-semibold text-[#f3f4f6] mt-1 truncate">
              {unassignedActiveWorkers.length > 0
                ? unassignedActiveWorkers.map((w) => w.name).join(', ')
                : 'All active operators assigned'}
            </p>
            <p className="text-xs text-[#9ca3af] mt-0.5">
              Available for immediate machine dispatch
            </p>
          </div>
        </div>
      </div>

      {/* Row 3 — 2 Recharts Analytics Panels */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 bg-[#14171d] border border-[#1f242d] rounded-xl p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-semibold text-[#f3f4f6]">
                Production Orders: Target vs. Completed Units
              </h3>
              <p className="text-xs text-[#9ca3af]">
                Live batch progress across active manufacturing lines
              </p>
            </div>
          </div>
          <div className="w-full h-[260px]">
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={productionChartData} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1f242d" vertical={false} />
                <XAxis dataKey="id" stroke="#9ca3af" fontSize={12} tickLine={false} />
                <YAxis stroke="#9ca3af" fontSize={12} tickLine={false} />
                <Tooltip
                  contentStyle={DARK_TOOLTIP_STYLE}
                  cursor={{ fill: '#1a1e26' }}
                />
                <Legend wrapperStyle={{ fontSize: '12px', color: '#9ca3af' }} />
                <Bar dataKey="targetUnits" name="Target Units" fill="#374151" radius={[4, 4, 0, 0]} />
                <Bar dataKey="completedUnits" name="Completed Units" fill="#f97316" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-1 bg-[#14171d] border border-[#1f242d] rounded-xl p-5 flex flex-col">
          <div className="mb-2">
            <h3 className="text-sm font-semibold text-[#f3f4f6]">
              Machine Fleet Status
            </h3>
            <p className="text-xs text-[#9ca3af]">
              Real-time operational state distribution
            </p>
          </div>
          <div className="w-full h-[260px] flex-1">
            <ResponsiveContainer width="100%" height={260}>
              <PieChart>
                <Pie
                  data={fleetPieData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="45%"
                  innerRadius={56}
                  outerRadius={84}
                  paddingAngle={4}
                  stroke="none"
                >
                  {fleetPieData.map((entry) => (
                    <Cell key={entry.name} fill={FLEET_COLORS[entry.name]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={DARK_TOOLTIP_STYLE} />
                <Legend wrapperStyle={{ fontSize: '12px', color: '#9ca3af' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Row 4 — Bottom Split Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Left: Live Alerts Feed */}
        <div className="bg-[#14171d] border border-[#1f242d] rounded-xl p-5 flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Bell className="w-4 h-4 text-[#f97316]" />
              <h3 className="text-sm font-semibold text-[#f3f4f6]">Live Alerts Feed</h3>
            </div>
            <span className="text-xs text-[#9ca3af]">
              {unacknowledgedAlerts.length} unacknowledged
            </span>
          </div>

          {unacknowledgedAlerts.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center py-10 text-center">
              <CheckCircle2 className="w-8 h-8 text-emerald-400 mb-2" />
              <p className="text-sm font-medium text-[#f3f4f6]">All alerts acknowledged</p>
              <p className="text-xs text-[#9ca3af] mt-0.5">
                No pending anomalies on the factory floor.
              </p>
            </div>
          ) : (
            <div className="space-y-3 max-h-[320px] overflow-y-auto pr-1">
              {unacknowledgedAlerts.map((alert) => (
                <div
                  key={alert.id}
                  className="bg-[#1a1e26] border border-[#1f242d] rounded-lg p-3.5 flex items-start justify-between gap-3"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <StatusBadge label={alert.severity} />
                      <span className="text-xs text-[#9ca3af]">{alert.timestamp}</span>
                    </div>
                    <p className="text-sm font-medium text-[#f3f4f6] mt-1.5">
                      {alert.title}
                    </p>
                    <p className="text-xs text-[#9ca3af] mt-0.5">{alert.message}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => acknowledgeAlert(alert.id)}
                    className="shrink-0 px-3 py-1.5 rounded-md text-xs font-medium bg-[#14171d] hover:bg-[#f97316] text-[#f3f4f6] border border-[#1f242d] hover:border-[#f97316] transition-colors"
                  >
                    Acknowledge
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right: Live Machine Floor Monitor Table */}
        <div className="bg-[#14171d] border border-[#1f242d] rounded-xl p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-[#f3f4f6]">
              Live Machine Floor Monitor
            </h3>
            <span className="text-xs text-[#9ca3af]">{machines.length} units</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#1f242d] text-xs text-[#9ca3af]">
                  <th className="pb-2.5 font-medium">Machine</th>
                  <th className="pb-2.5 font-medium">Line</th>
                  <th className="pb-2.5 font-medium">Operator</th>
                  <th className="pb-2.5 font-medium">Temp</th>
                  <th className="pb-2.5 font-medium text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1f242d] text-xs">
                {machines.map((machine) => (
                  <tr key={machine.id} className="hover:bg-[#1a1e26]/60 transition-colors">
                    <td className="py-2.5 pr-3">
                      <div className="font-medium text-[#f3f4f6]">{machine.id}</div>
                      <div className="text-[#9ca3af] truncate max-w-[150px]">{machine.name}</div>
                    </td>
                    <td className="py-2.5 pr-3 text-[#9ca3af] whitespace-nowrap">
                      {machine.line}
                    </td>
                    <td className="py-2.5 pr-3 text-[#f3f4f6]">
                      {(() => {
                        const assigned = getAssignedOperators(machine.id);
                        if (assigned.length === 0) {
                          return <span className="text-[#9ca3af]">Unassigned</span>;
                        }
                        return assigned
                          .map((w) =>
                            w.status !== 'Active' ? `${w.name} (${w.status})` : w.name
                          )
                          .join(', ');
                      })()}
                    </td>
                    <td className="py-2.5 pr-3 whitespace-nowrap">
                      <span
                        className={
                          machine.temperature > 82
                            ? 'text-rose-400 font-semibold'
                            : machine.temperature >= 75
                              ? 'text-amber-400 font-medium'
                              : 'text-[#f3f4f6]'
                        }
                      >
                        {machine.temperature}°C
                      </span>
                    </td>
                    <td className="py-2.5 text-right whitespace-nowrap">
                      <StatusBadge label={machine.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
