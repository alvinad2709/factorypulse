import { useRef } from 'react';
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
  Low: 'bg-zinc-500/15 text-zinc-400 border-zinc-500/30',
  Idle: 'text-amber-400 bg-amber-500/10 border-amber-500/20',
  'On Break': 'text-amber-400 bg-amber-500/10 border-amber-500/20',
  Medium: 'bg-amber-500/15 text-amber-300 border-amber-500/30 font-medium',
  High: 'bg-orange-500/15 text-orange-400 border-orange-500/40 font-semibold',
  Fault: 'text-rose-400 bg-rose-500/10 border-rose-500/20',
  Delayed: 'text-rose-400 bg-rose-500/10 border-rose-500/20',
  Critical:
    'bg-red-600/30 text-red-200 border-red-500 font-bold uppercase tracking-wider shadow-[0_0_12px_rgba(239,68,68,0.35)]',
};

const FLEET_COLORS = {
  Operating: '#10b981',
  Idle: '#f59e0b',
  Fault: '#f43f5e',
};

const DARK_TOOLTIP_STYLE = {
  backgroundColor: '#0e1218',
  borderColor: 'rgba(255,255,255,0.1)',
  borderRadius: '0.5rem',
  color: '#f3f4f6',
  fontSize: '12px',
};

function StatusBadge({ label }) {
  const classes =
    STATUS_BADGE_STYLES[label] || 'text-slate-400 bg-white/[0.04] border-white/[0.07]';
  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded-md text-xs font-medium border ${classes}`}
    >
      {label === 'Critical' && (
        <span className="inline-block w-2 h-2 rounded-full bg-red-500 animate-pulse mr-1.5" />
      )}
      {label}
    </span>
  );
}

function scrollTrack(ref, direction) {
  const el = ref.current;
  if (!el) return;
  const step = el.clientWidth + 12;
  if (direction === 1 && el.scrollLeft + el.clientWidth >= el.scrollWidth - 4) {
    el.scrollTo({ left: 0, behavior: 'smooth' });
  } else if (direction === -1 && el.scrollLeft <= 4) {
    el.scrollTo({ left: el.scrollWidth, behavior: 'smooth' });
  } else {
    el.scrollBy({ left: direction * step, behavior: 'smooth' });
  }
}

function StatusCarouselTile({ icon: Icon, iconClassName, label, headerRight, items, emptyText }) {
  const trackRef = useRef(null);

  return (
    <div className="surface-card surface-card-hover rounded-2xl p-4 flex flex-col justify-between min-w-0 h-full">
      <div className="flex items-center justify-between gap-2 mb-3 min-w-0">
        <div className="flex items-center gap-3 min-w-0">
          <div
            className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${iconClassName}`}
          >
            <Icon className="w-4 h-4" />
          </div>
          <span className="text-xs font-medium text-slate-400 truncate">{label}</span>
        </div>
        <div className="shrink-0">{headerRight}</div>
      </div>

      <div className="flex items-center gap-2.5 min-w-0 w-full">
        {items.length > 1 && (
          <div className="w-9 shrink-0 flex items-center justify-center">
            <button
              type="button"
              aria-label="Previous item"
              onClick={() => scrollTrack(trackRef, -1)}
              className="w-7 h-7 rounded-md bg-[#07090d]/75/80 hover:bg-[#1f242d] border border-white/[0.07] text-slate-400 hover:text-[#f97316] flex items-center justify-center transition-colors"
            >
              <svg viewBox="0 0 10 10" className="w-2.5 h-2.5 fill-current">
                <polygon points="7,1 2,5 7,9" />
              </svg>
            </button>
          </div>
        )}

        <div
          ref={trackRef}
          className="flex-1 min-w-0 flex overflow-x-auto snap-x snap-mandatory gap-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {items.length === 0 ? (
            <p className="text-xs text-slate-400">{emptyText}</p>
          ) : (
            items.map((item) => (
              <div
                key={item.key}
                className="w-full min-w-full max-w-full shrink-0 snap-start overflow-hidden"
              >
                <div className="flex items-center justify-between gap-2 min-w-0">
                  <p
                    title={item.title}
                    className="text-sm font-bold text-white truncate min-w-0 flex-1"
                  >
                    {item.title}
                  </p>
                  <div className="shrink-0">{item.badge}</div>
                </div>
                <p className="text-xs text-slate-400 truncate mt-1">{item.subtitle}</p>
              </div>
            ))
          )}
        </div>

        {items.length > 1 && (
          <button
            type="button"
            aria-label="Next item"
            onClick={() => scrollTrack(trackRef, 1)}
            className="shrink-0 w-7 h-7 rounded-md bg-[#07090d]/75/80 hover:bg-[#1f242d] border border-white/[0.07] text-slate-400 hover:text-[#f97316] flex items-center justify-center transition-colors"
          >
            <svg viewBox="0 0 10 10" className="w-2.5 h-2.5 fill-current">
              <polygon points="3,1 8,5 3,9" />
            </svg>
          </button>
        )}
      </div>
    </div>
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
    currentUser,
  } = useFactory();

  const assignedStation =
    currentUser?.role === 'worker' && currentUser.assignedMachineId
      ? machines.find((m) => m.id === currentUser.assignedMachineId) || null
      : null;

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
  const bottleneckMachines = [...machines]
    .filter((m) => m.status === 'Fault' || m.downtimeMinutes > 0)
    .sort((a, b) => {
      if (a.status === 'Fault' && b.status !== 'Fault') return -1;
      if (b.status === 'Fault' && a.status !== 'Fault') return 1;
      return b.downtimeMinutes - a.downtimeMinutes;
    });

  const thermalMachines = [...machines].sort((a, b) => b.temperature - a.temperature);
  const hottestMachine = thermalMachines[0] || null;

  const isTaskCompleted = (t) => Boolean(t.completed) || t.status === 'Completed';
  const priorityRank = { Critical: 0, High: 1, Medium: 2, Low: 3 };
  const pendingMaintenance = maintenanceTasks
    .filter((t) => !isTaskCompleted(t))
    .sort((a, b) => (priorityRank[a.priority] ?? 4) - (priorityRank[b.priority] ?? 4));

  const unresolvedIncidents = safetyIncidents
    .filter((s) => !s.resolved)
    .sort((a, b) => (priorityRank[a.severity] ?? 4) - (priorityRank[b.severity] ?? 4));

  const activeProductionOrders = productionOrders
    .filter((o) => o.status === 'In Progress' || o.status === 'Delayed')
    .sort((a, b) => {
      if (a.status === 'Delayed' && b.status !== 'Delayed') return -1;
      if (b.status === 'Delayed' && a.status !== 'Delayed') return 1;
      return 0;
    });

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
      {currentUser?.role === 'worker' && (
        <div className="surface-card surface-card-hover rounded-2xl px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-3">
            <span className="px-2.5 py-1 rounded-md text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              My Assigned Station
            </span>
            <span className="text-sm font-semibold text-slate-100">
              {assignedStation
                ? `${assignedStation.id} — ${assignedStation.name} (${assignedStation.line})`
                : 'Unassigned — Floor Float'}
            </span>
          </div>
          {assignedStation && <StatusBadge label={assignedStation.status} />}
        </div>
      )}

      {/* Row 1 — 4 Top KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="surface-card surface-card-hover rounded-2xl p-5">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-medium uppercase tracking-wider text-slate-400">
              Fleet OEE / Utilization
            </span>
            <span className="p-2 rounded-lg bg-[#f97316]/10 text-[#f97316]">
              <Activity className="w-4 h-4" />
            </span>
          </div>
          <div className="text-2xl font-bold text-slate-100">{avgUtilization}%</div>
          <p className="text-xs text-slate-400 mt-1">
            Avg utilization across {machines.length} machines
          </p>
        </div>

        <div className="surface-card surface-card-hover rounded-2xl p-5">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-medium uppercase tracking-wider text-slate-400">
              Active Machines
            </span>
            <span className="p-2 rounded-lg bg-emerald-500/10 text-emerald-400">
              <Cpu className="w-4 h-4" />
            </span>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-2xl font-bold text-slate-100">
              {operatingCount} / {machines.length}
            </span>
            {faultCount > 0 && <StatusBadge label={`${faultCount} Fault`} />}
          </div>
          <p className="text-xs text-slate-400 mt-1">
            {idleCount} idle • {faultCount} in fault
          </p>
        </div>

        <div className="surface-card surface-card-hover rounded-2xl p-5">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-medium uppercase tracking-wider text-slate-400">
              Shift Production Output
            </span>
            <span className="p-2 rounded-lg bg-[#f97316]/10 text-[#f97316]">
              <PackageCheck className="w-4 h-4" />
            </span>
          </div>
          <div className="flex items-baseline justify-between">
            <span className="text-2xl font-bold text-slate-100">
              {totalCompleted.toLocaleString()}
            </span>
            <span className="text-xs text-slate-400">
              / {totalTarget.toLocaleString()} units ({productionPct}%)
            </span>
          </div>
          <div className="w-full h-2 bg-white/[0.04] rounded-full overflow-hidden mt-3">
            <div
              className="h-full bg-[#f97316] rounded-full transition-all duration-300"
              style={{ width: `${productionPct}%` }}
            />
          </div>
        </div>

        <div className="surface-card surface-card-hover rounded-2xl p-5">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-medium uppercase tracking-wider text-slate-400">
              Workforce On-Shift
            </span>
            <span className="p-2 rounded-lg bg-emerald-500/10 text-emerald-400">
              <Users className="w-4 h-4" />
            </span>
          </div>
          <div className="text-2xl font-bold text-slate-100">
            {activeWorkers.length} / {workers.length}
          </div>
          <p className="text-xs text-slate-400 mt-1">
            {unassignedActiveWorkers.length} unassigned active operator
            {unassignedActiveWorkers.length === 1 ? '' : 's'}
          </p>
        </div>
      </div>

      {/* Row 2 — 6 Live Floor-Question Status Tiles (3x2 grid) */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 items-stretch">
        <StatusCarouselTile
          icon={AlertTriangle}
          iconClassName="bg-rose-500/10 text-rose-400"
          label="Primary Bottleneck"
          headerRight={
            <span className="text-xs font-semibold text-slate-100">
              {bottleneckMachines.length}
            </span>
          }
          emptyText="No active bottlenecks"
          items={bottleneckMachines.map((m) => ({
            key: m.id,
            title: `${m.id} — ${m.name}`,
            badge: <StatusBadge label={m.status === 'Fault' ? 'Critical' : m.status} />,
            subtitle: `${m.downtimeMinutes} min downtime • ${m.line}`,
          }))}
        />

        <StatusCarouselTile
          icon={Flame}
          iconClassName="bg-[#f97316]/10 text-[#f97316]"
          label="Peak Thermal Load"
          headerRight={
            <span
              className={`text-xs font-semibold ${
                (hottestMachine?.temperature ?? 0) >= 80
                  ? 'text-rose-400'
                  : (hottestMachine?.temperature ?? 0) >= 72
                    ? 'text-amber-400'
                    : 'text-emerald-400'
              }`}
            >
              {hottestMachine?.temperature ?? 0}°C
            </span>
          }
          emptyText="No thermal telemetry"
          items={thermalMachines.map((m) => ({
            key: m.id,
            title: `${m.id} — ${m.name}`,
            badge: (
              <span
                className={`inline-flex items-center px-2 py-0.5 rounded-md text-xs font-semibold border ${
                  m.temperature >= 80
                    ? 'text-rose-400 bg-rose-500/10 border-rose-500/20'
                    : m.temperature >= 72
                      ? 'text-amber-400 bg-amber-500/10 border-amber-500/20'
                      : 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20'
                }`}
              >
                {m.temperature}°C
              </span>
            ),
            subtitle: `Threshold 82°C • ${m.line}`,
          }))}
        />

        <StatusCarouselTile
          icon={Wrench}
          iconClassName="bg-amber-500/10 text-amber-400"
          label="Next Maintenance Due"
          headerRight={
            <span className="text-xs font-semibold text-slate-100">
              {pendingMaintenance.length}
            </span>
          }
          emptyText="All maintenance tasks completed"
          items={pendingMaintenance.map((t) => ({
            key: t.id,
            title: t.title,
            badge: <StatusBadge label={t.priority} />,
            subtitle: `${t.machineId} • Due ${t.dueDate || t.dueWindow || 'Today'}`,
          }))}
        />

        <StatusCarouselTile
          icon={ShieldAlert}
          iconClassName="bg-rose-500/10 text-rose-400"
          label="Open Safety Incidents"
          headerRight={
            <span
              className={`text-xs font-semibold ${
                unresolvedIncidents.length > 0 ? 'text-rose-400' : 'text-slate-100'
              }`}
            >
              {unresolvedIncidents.length}
            </span>
          }
          emptyText="Zero open safety incidents"
          items={unresolvedIncidents.map((s) => ({
            key: s.id,
            title: s.location,
            badge: <StatusBadge label={s.severity} />,
            subtitle: `${s.description} • ${s.machineId || s.timestamp}`,
          }))}
        />

        <StatusCarouselTile
          icon={ClipboardList}
          iconClassName="bg-[#f97316]/10 text-[#f97316]"
          label="Active Production Orders"
          headerRight={
            <span className="text-xs font-semibold text-slate-100">
              {activeProductionOrders.length}
            </span>
          }
          emptyText="No active production orders"
          items={activeProductionOrders.map((o) => {
            const pct =
              o.targetUnits > 0
                ? Math.min(100, Math.round((o.completedUnits / o.targetUnits) * 100))
                : 0;
            return {
              key: o.id,
              title: `${o.id} — ${o.productName}`,
              badge: <StatusBadge label={o.status} />,
              subtitle: `${o.completedUnits}/${o.targetUnits} units (${pct}%) • ${o.line}`,
            };
          })}
        />

        <StatusCarouselTile
          icon={UserCheck}
          iconClassName="bg-emerald-500/10 text-emerald-400"
          label="Unassigned Active Operators"
          headerRight={
            <span className="text-xs font-semibold text-slate-100">
              {unassignedActiveWorkers.length}
            </span>
          }
          emptyText="All active operators assigned"
          items={unassignedActiveWorkers.map((w) => ({
            key: w.id,
            title: `${w.name} (${w.id})`,
            badge: (
              <span className="inline-flex items-center px-2 py-0.5 rounded-md text-xs font-medium bg-white/[0.04] text-slate-100 border border-white/[0.07]">
                {w.skillLevel} • {w.shift}
              </span>
            ),
            subtitle: `${w.role} • ${(w.certifications || []).join(', ') || 'Floor Float'}`,
          }))}
        />
      </div>

      {/* Row 3 — 2 Recharts Analytics Panels */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 surface-card surface-card-hover rounded-2xl p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-semibold text-slate-100">
                Production Orders: Target vs. Completed Units
              </h3>
              <p className="text-xs text-slate-400">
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

        <div className="lg:col-span-1 surface-card surface-card-hover rounded-2xl p-5 flex flex-col">
          <div className="mb-2">
            <h3 className="text-sm font-semibold text-slate-100">
              Machine Fleet Status
            </h3>
            <p className="text-xs text-slate-400">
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
        <div className="surface-card surface-card-hover rounded-2xl p-5 flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Bell className="w-4 h-4 text-[#f97316]" />
              <h3 className="text-sm font-semibold text-slate-100">Live Alerts Feed</h3>
            </div>
            <span className="text-xs text-slate-400">
              {unacknowledgedAlerts.length} unacknowledged
            </span>
          </div>

          {unacknowledgedAlerts.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center py-10 text-center">
              <CheckCircle2 className="w-8 h-8 text-emerald-400 mb-2" />
              <p className="text-sm font-medium text-slate-100">All alerts acknowledged</p>
              <p className="text-xs text-slate-400 mt-0.5">
                No pending anomalies on the factory floor.
              </p>
            </div>
          ) : (
            <div className="space-y-3 max-h-[320px] overflow-y-auto pr-1">
              {unacknowledgedAlerts.map((alert) => (
                <div
                  key={alert.id}
                  className="bg-white/[0.04] border border-white/[0.07] rounded-lg p-3.5 flex items-start justify-between gap-3"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <StatusBadge label={alert.severity} />
                      <span className="text-xs text-slate-400">{alert.timestamp}</span>
                    </div>
                    <p className="text-sm font-medium text-slate-100 mt-1.5">
                      {alert.title}
                    </p>
                    <p className="text-xs text-slate-400 mt-0.5">{alert.message}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => acknowledgeAlert(alert.id)}
                    className="shrink-0 px-3 py-1.5 rounded-md text-xs font-medium bg-[#0e1218] hover:bg-[#f97316] text-slate-100 border border-white/[0.07] hover:border-[#f97316] transition-colors"
                  >
                    Acknowledge
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right: Live Machine Floor Monitor Table */}
        <div className="surface-card surface-card-hover rounded-2xl p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-slate-100">
              Live Machine Floor Monitor
            </h3>
            <span className="text-xs text-slate-400">{machines.length} units</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-white/[0.07] text-xs text-slate-400">
                  <th className="pb-2.5 font-medium">Machine</th>
                  <th className="pb-2.5 font-medium">Line</th>
                  <th className="pb-2.5 font-medium">Operator</th>
                  <th className="pb-2.5 font-medium">Temp</th>
                  <th className="pb-2.5 font-medium text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1f242d] text-xs">
                {machines.map((machine) => (
                  <tr key={machine.id} className="hover:bg-white/[0.04]/60 transition-colors">
                    <td className="py-2.5 pr-3">
                      <div className="font-medium text-slate-100">{machine.id}</div>
                      <div className="text-slate-400 truncate max-w-[150px]">{machine.name}</div>
                    </td>
                    <td className="py-2.5 pr-3 text-slate-400 whitespace-nowrap">
                      {machine.line}
                    </td>
                    <td className="py-2.5 pr-3 text-slate-100">
                      {(() => {
                        const assigned = getAssignedOperators(machine.id);
                        if (assigned.length === 0) {
                          return <span className="text-slate-400">Unassigned</span>;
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
                              : 'text-slate-100'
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
