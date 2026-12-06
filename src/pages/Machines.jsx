import { useState, useMemo } from 'react';
import {
  Cpu,
  CheckCircle2,
  PauseCircle,
  AlertOctagon,
  Search,
  Flame,
  Wrench,
  Clock,
  Activity,
  ShieldCheck,
  Users,
  X,
  LineChart as LineChartIcon,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import { useFactory } from '../context/FactoryContext';

const STATUS_FILTERS = ['All', 'Operating', 'Idle', 'Fault'];
const STATUS_ACTIONS = ['Operating', 'Idle', 'Fault'];

const STATUS_BADGE_CLASSES = {
  Operating: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20',
  Idle: 'text-amber-400 bg-amber-500/10 border-amber-500/20',
  Fault: 'text-rose-400 bg-rose-500/10 border-rose-500/20',
};

const ACTIVE_BUTTON_CLASSES = {
  Operating: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/40',
  Idle: 'bg-amber-500/15 text-amber-400 border-amber-500/40',
  Fault: 'bg-rose-500/15 text-rose-400 border-rose-500/40',
};

const PRIORITY_BADGE_CLASSES = {
  Critical: 'text-rose-400 bg-rose-500/10 border-rose-500/20',
  Medium: 'text-amber-400 bg-amber-500/10 border-amber-500/20',
  Low: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20',
};

const DARK_TOOLTIP_STYLE = {
  backgroundColor: '#14171d',
  borderColor: '#1f242d',
  borderRadius: '0.5rem',
  color: '#f3f4f6',
  fontSize: '12px',
};

function buildTelemetryTrend(machine) {
  const labels = ['-35m', '-30m', '-25m', '-20m', '-15m', '-10m', '-5m', 'Now'];
  const tempOffsets = [-4, -3, -2, -3, -1, -2, -1, 0];
  const utilOffsets = [-6, -4, -5, -2, -3, -1, -2, 0];

  return labels.map((time, idx) => {
    const isNow = idx === labels.length - 1;
    const temp = isNow
      ? machine.temperature
      : Math.max(30, Math.min(98, machine.temperature + tempOffsets[idx]));
    const util = isNow
      ? machine.utilization
      : machine.utilization === 0
        ? 0
        : Math.max(20, Math.min(100, machine.utilization + utilOffsets[idx]));

    return {
      time,
      temperature: temp,
      utilization: util,
    };
  });
}

export default function Machines() {
  const { machines, workers, maintenanceTasks, updateMachineStatus } = useFactory();

  const [statusFilter, setStatusFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedMachineId, setSelectedMachineId] = useState(null);

  const totalFleet = machines.length;
  const operatingCount = machines.filter((m) => m.status === 'Operating').length;
  const idleCount = machines.filter((m) => m.status === 'Idle').length;
  const faultCount = machines.filter((m) => m.status === 'Fault').length;

  const filteredMachines = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return machines.filter((m) => {
      if (statusFilter !== 'All' && m.status !== statusFilter) return false;
      if (!q) return true;
      return (
        m.id.toLowerCase().includes(q) ||
        m.name.toLowerCase().includes(q) ||
        m.line.toLowerCase().includes(q)
      );
    });
  }, [machines, statusFilter, searchQuery]);

  const selectedMachine = useMemo(
    () => machines.find((m) => m.id === selectedMachineId) || null,
    [machines, selectedMachineId]
  );

  const selectedOperators = useMemo(() => {
    if (!selectedMachine) return [];
    return workers.filter((w) => w.assignedMachineId === selectedMachine.id);
  }, [workers, selectedMachine]);

  const selectedTasks = useMemo(() => {
    if (!selectedMachine) return [];
    return maintenanceTasks.filter((t) => t.machineId === selectedMachine.id);
  }, [maintenanceTasks, selectedMachine]);

  const selectedTrendData = useMemo(
    () => (selectedMachine ? buildTelemetryTrend(selectedMachine) : []),
    [selectedMachine]
  );

  return (
    <div className="space-y-6">
      {/* Top Fleet Summary */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-[#14171d] border border-[#1f242d] rounded-xl p-4">
          <div className="flex items-center justify-between text-xs text-[#9ca3af] mb-1">
            <span>Total Fleet</span>
            <Cpu className="w-4 h-4 text-[#f97316]" />
          </div>
          <div className="text-2xl font-bold text-[#f3f4f6]">{totalFleet}</div>
        </div>

        <div className="bg-[#14171d] border border-[#1f242d] rounded-xl p-4">
          <div className="flex items-center justify-between text-xs text-[#9ca3af] mb-1">
            <span>Operating</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-bold text-emerald-400">{operatingCount}</div>
        </div>

        <div className="bg-[#14171d] border border-[#1f242d] rounded-xl p-4">
          <div className="flex items-center justify-between text-xs text-[#9ca3af] mb-1">
            <span>Idle</span>
            <PauseCircle className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-2xl font-bold text-amber-400">{idleCount}</div>
        </div>

        <div className="bg-[#14171d] border border-[#1f242d] rounded-xl p-4">
          <div className="flex items-center justify-between text-xs text-[#9ca3af] mb-1">
            <span>Fault / Down</span>
            <AlertOctagon className="w-4 h-4 text-rose-400" />
          </div>
          <div className="text-2xl font-bold text-rose-400">{faultCount}</div>
        </div>
      </div>

      {/* Filters & Search Bar */}
      <div className="bg-[#14171d] border border-[#1f242d] rounded-xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-[#9ca3af] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by machine ID, name, or line..."
            className="w-full pl-9 pr-3 py-2 rounded-lg bg-[#1a1e26] border border-[#1f242d] text-sm text-[#f3f4f6] placeholder-[#9ca3af] focus:outline-none focus:border-[#f97316]"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {STATUS_FILTERS.map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => setStatusFilter(status)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                statusFilter === status
                  ? 'bg-[#f97316] text-white border-[#f97316]'
                  : 'bg-[#1a1e26] text-[#9ca3af] border-[#1f242d] hover:text-[#f3f4f6]'
              }`}
            >
              {status}
            </button>
          ))}
        </div>
      </div>

      {/* Machine Fleet Grid */}
      {filteredMachines.length === 0 ? (
        <div className="bg-[#14171d] border border-[#1f242d] rounded-xl p-10 text-center text-sm text-[#9ca3af]">
          No machines match your current filter or search query.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {filteredMachines.map((machine) => {
            const assignedWorkers = workers.filter(
              (w) => w.assignedMachineId === machine.id
            );
            const isHighTemp = machine.temperature >= 80;

            return (
              <div
                key={machine.id}
                className="bg-[#14171d] border border-[#1f242d] rounded-xl p-5 flex flex-col justify-between gap-4 hover:border-[#2c3340] transition-colors"
              >
                <div className="space-y-4">
                  {/* Card Header */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 rounded text-xs font-mono font-semibold bg-[#1a1e26] text-[#f97316] border border-[#1f242d]">
                          {machine.id}
                        </span>
                        <span className="text-xs text-[#9ca3af] truncate">
                          {machine.line}
                        </span>
                      </div>
                      <h3 className="text-base font-semibold text-[#f3f4f6] mt-1.5 truncate">
                        {machine.name}
                      </h3>
                    </div>
                    <span
                      className={`shrink-0 inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-medium border ${
                        STATUS_BADGE_CLASSES[machine.status] ||
                        'text-[#9ca3af] bg-[#1a1e26] border-[#1f242d]'
                      }`}
                    >
                      {machine.status}
                    </span>
                  </div>

                  {/* Operator & Cert Row */}
                  <div className="flex items-center justify-between gap-2 bg-[#1a1e26] border border-[#1f242d] rounded-lg px-3 py-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <Users className="w-3.5 h-3.5 text-[#9ca3af] shrink-0" />
                      <span className="text-xs truncate">
                        {assignedWorkers.length === 0 ? (
                          <span className="text-[#9ca3af]">Unassigned</span>
                        ) : (
                          <span className="text-[#f3f4f6]">
                            {assignedWorkers.map((w) => w.name).join(', ')}
                          </span>
                        )}
                      </span>
                    </div>
                    <span className="shrink-0 px-2 py-0.5 rounded text-[11px] font-medium bg-[#14171d] text-[#9ca3af] border border-[#1f242d]">
                      {machine.requiredCert}
                    </span>
                  </div>

                  {/* Telemetry Block */}
                  <div className="space-y-3">
                    <div>
                      <div className="flex items-center justify-between text-xs mb-1.5">
                        <span className="text-[#9ca3af]">Utilization</span>
                        <span className="font-semibold text-[#f3f4f6]">
                          {machine.utilization}%
                        </span>
                      </div>
                      <div className="w-full h-2 bg-[#1a1e26] rounded-full overflow-hidden">
                        <div
                          className="h-full bg-[#f97316] rounded-full transition-all duration-300"
                          style={{ width: `${machine.utilization}%` }}
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-2 pt-1">
                      <div className="bg-[#1a1e26] border border-[#1f242d] rounded-lg p-2.5">
                        <div className="text-[11px] text-[#9ca3af]">Temp</div>
                        <div
                          className={`text-sm font-semibold mt-0.5 flex items-center gap-1 ${
                            isHighTemp ? 'text-rose-400' : 'text-[#f3f4f6]'
                          }`}
                        >
                          {isHighTemp && <Flame className="w-3.5 h-3.5 text-rose-400 shrink-0" />}
                          {machine.temperature}°C
                        </div>
                      </div>

                      <div className="bg-[#1a1e26] border border-[#1f242d] rounded-lg p-2.5">
                        <div className="text-[11px] text-[#9ca3af]">Health</div>
                        <div className="text-sm font-semibold text-[#f3f4f6] mt-0.5">
                          {machine.healthScore}%
                        </div>
                      </div>

                      <div className="bg-[#1a1e26] border border-[#1f242d] rounded-lg p-2.5">
                        <div className="text-[11px] text-[#9ca3af]">Downtime</div>
                        <div className="text-sm font-semibold text-[#f3f4f6] mt-0.5">
                          {machine.downtimeMinutes} min
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Quick Status Controls + Drawer Trigger */}
                <div className="space-y-2.5 pt-2 border-t border-[#1f242d]">
                  <div className="grid grid-cols-3 gap-2">
                    {STATUS_ACTIONS.map((status) => {
                      const isActive = machine.status === status;
                      return (
                        <button
                          key={status}
                          type="button"
                          onClick={() => updateMachineStatus(machine.id, status)}
                          className={`py-1.5 px-2 rounded-lg text-xs font-medium border transition-colors ${
                            isActive
                              ? ACTIVE_BUTTON_CLASSES[status]
                              : 'bg-[#1a1e26] text-[#9ca3af] border-[#1f242d] hover:text-[#f3f4f6]'
                          }`}
                        >
                          {status}
                        </button>
                      );
                    })}
                  </div>

                  <button
                    type="button"
                    onClick={() => setSelectedMachineId(machine.id)}
                    className="w-full inline-flex items-center justify-center gap-2 py-2 px-3 rounded-lg bg-[#1a1e26] hover:bg-[#f97316] text-[#f3f4f6] border border-[#1f242d] hover:border-[#f97316] text-xs font-medium transition-colors"
                  >
                    <LineChartIcon className="w-3.5 h-3.5" />
                    Telemetry & Logs
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Slide-Over Telemetry Detail Drawer */}
      {selectedMachine && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div
            className="fixed inset-0 bg-black/65"
            onClick={() => setSelectedMachineId(null)}
          />
          <aside className="relative z-10 w-full max-w-xl bg-[#14171d] border-l border-[#1f242d] h-full overflow-y-auto p-6 space-y-6">
            {/* Drawer Header */}
            <div className="flex items-start justify-between gap-4 border-b border-[#1f242d] pb-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded text-xs font-mono font-semibold bg-[#1a1e26] text-[#f97316] border border-[#1f242d]">
                    {selectedMachine.id}
                  </span>
                  <span
                    className={`inline-flex items-center px-2 py-0.5 rounded-md text-xs font-medium border ${
                      STATUS_BADGE_CLASSES[selectedMachine.status]
                    }`}
                  >
                    {selectedMachine.status}
                  </span>
                </div>
                <h2 className="text-lg font-semibold text-[#f3f4f6] mt-2">
                  {selectedMachine.name}
                </h2>
                <p className="text-xs text-[#9ca3af]">{selectedMachine.line}</p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedMachineId(null)}
                className="p-1.5 rounded-lg text-[#9ca3af] hover:text-[#f3f4f6] hover:bg-[#1a1e26]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Quick Status Controls inside Drawer */}
            <div>
              <h4 className="text-xs font-medium uppercase tracking-wider text-[#9ca3af] mb-2">
                Machine Control State
              </h4>
              <div className="grid grid-cols-3 gap-2">
                {STATUS_ACTIONS.map((status) => {
                  const isActive = selectedMachine.status === status;
                  return (
                    <button
                      key={status}
                      type="button"
                      onClick={() => updateMachineStatus(selectedMachine.id, status)}
                      className={`py-2 px-3 rounded-lg text-xs font-medium border transition-colors ${
                        isActive
                          ? ACTIVE_BUTTON_CLASSES[status]
                          : 'bg-[#1a1e26] text-[#9ca3af] border-[#1f242d] hover:text-[#f3f4f6]'
                      }`}
                    >
                      {status}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Recharts Thermal & Utilization Trend */}
            <div className="bg-[#0b0d10] border border-[#1f242d] rounded-xl p-4">
              <div className="flex items-center justify-between mb-3">
                <div>
                  <h4 className="text-sm font-semibold text-[#f3f4f6]">
                    Thermal & Utilization Trend
                  </h4>
                  <p className="text-xs text-[#9ca3af]">
                    8-interval rolling telemetry (°C & %)
                  </p>
                </div>
                <span
                  className={`text-xs font-semibold ${
                    selectedMachine.temperature >= 80 ? 'text-rose-400' : 'text-[#f97316]'
                  }`}
                >
                  {selectedMachine.temperature}°C / {selectedMachine.utilization}%
                </span>
              </div>
              <div className="w-full h-[220px]">
                <ResponsiveContainer width="100%" height={220}>
                  <AreaChart
                    data={selectedTrendData}
                    margin={{ top: 8, right: 12, left: -16, bottom: 0 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#1f242d" vertical={false} />
                    <XAxis dataKey="time" stroke="#9ca3af" fontSize={11} tickLine={false} />
                    <YAxis stroke="#9ca3af" fontSize={11} tickLine={false} domain={[0, 100]} />
                    <Tooltip contentStyle={DARK_TOOLTIP_STYLE} />
                    <Legend wrapperStyle={{ fontSize: '12px', color: '#9ca3af' }} />
                    <Area
                      type="monotone"
                      dataKey="temperature"
                      name="Temp (°C)"
                      stroke="#f97316"
                      fill="#f97316"
                      fillOpacity={0.18}
                      strokeWidth={2}
                    />
                    <Area
                      type="monotone"
                      dataKey="utilization"
                      name="Utilization (%)"
                      stroke="#10b981"
                      fill="#10b981"
                      fillOpacity={0.15}
                      strokeWidth={2}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Machine Specifications */}
            <div>
              <h4 className="text-xs font-medium uppercase tracking-wider text-[#9ca3af] mb-2.5">
                Machine Specifications
              </h4>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                <div className="bg-[#1a1e26] border border-[#1f242d] rounded-lg p-3">
                  <div className="flex items-center gap-1.5 text-xs text-[#9ca3af]">
                    <Clock className="w-3.5 h-3.5" />
                    Operating Hours
                  </div>
                  <div className="text-sm font-semibold text-[#f3f4f6] mt-1">
                    {selectedMachine.operatingHours.toLocaleString()} hrs
                  </div>
                </div>

                <div className="bg-[#1a1e26] border border-[#1f242d] rounded-lg p-3">
                  <div className="flex items-center gap-1.5 text-xs text-[#9ca3af]">
                    <AlertOctagon className="w-3.5 h-3.5" />
                    Downtime
                  </div>
                  <div className="text-sm font-semibold text-[#f3f4f6] mt-1">
                    {selectedMachine.downtimeMinutes} min
                  </div>
                </div>

                <div className="bg-[#1a1e26] border border-[#1f242d] rounded-lg p-3">
                  <div className="flex items-center gap-1.5 text-xs text-[#9ca3af]">
                    <Activity className="w-3.5 h-3.5" />
                    Health Score
                  </div>
                  <div className="text-sm font-semibold text-[#f3f4f6] mt-1">
                    {selectedMachine.healthScore}%
                  </div>
                </div>

                <div className="bg-[#1a1e26] border border-[#1f242d] rounded-lg p-3">
                  <div className="flex items-center gap-1.5 text-xs text-[#9ca3af]">
                    <Wrench className="w-3.5 h-3.5" />
                    Last Serviced
                  </div>
                  <div className="text-sm font-semibold text-[#f3f4f6] mt-1">
                    {selectedMachine.lastServiced}
                  </div>
                </div>

                <div className="bg-[#1a1e26] border border-[#1f242d] rounded-lg p-3 col-span-2 sm:col-span-2">
                  <div className="flex items-center gap-1.5 text-xs text-[#9ca3af]">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    Required Certification
                  </div>
                  <div className="text-sm font-semibold text-[#f97316] mt-1">
                    {selectedMachine.requiredCert}
                  </div>
                </div>
              </div>
            </div>

            {/* Assigned Operators */}
            <div>
              <h4 className="text-xs font-medium uppercase tracking-wider text-[#9ca3af] mb-2.5">
                Assigned Operators ({selectedOperators.length})
              </h4>
              {selectedOperators.length === 0 ? (
                <div className="bg-[#1a1e26] border border-[#1f242d] rounded-lg p-3 text-xs text-[#9ca3af]">
                  No operators currently assigned to this machine.
                </div>
              ) : (
                <div className="space-y-2">
                  {selectedOperators.map((op) => (
                    <div
                      key={op.id}
                      className="bg-[#1a1e26] border border-[#1f242d] rounded-lg px-3.5 py-2.5 flex items-center justify-between"
                    >
                      <div>
                        <div className="text-sm font-medium text-[#f3f4f6]">{op.name}</div>
                        <div className="text-xs text-[#9ca3af]">
                          {op.id} • {op.role} • {op.shift} Shift
                        </div>
                      </div>
                      <span className="text-xs text-[#9ca3af]">{op.status}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Maintenance Tasks for Machine */}
            <div>
              <h4 className="text-xs font-medium uppercase tracking-wider text-[#9ca3af] mb-2.5">
                Maintenance Logs & Schedule ({selectedTasks.length})
              </h4>
              {selectedTasks.length === 0 ? (
                <div className="bg-[#1a1e26] border border-[#1f242d] rounded-lg p-3 text-xs text-[#9ca3af]">
                  No scheduled maintenance tasks for {selectedMachine.id}.
                </div>
              ) : (
                <div className="space-y-2">
                  {selectedTasks.map((task) => (
                    <div
                      key={task.id}
                      className="bg-[#1a1e26] border border-[#1f242d] rounded-lg px-3.5 py-2.5 flex items-start justify-between gap-3"
                    >
                      <div>
                        <div className="text-sm font-medium text-[#f3f4f6]">
                          {task.title}
                        </div>
                        <div className="text-xs text-[#9ca3af] mt-0.5">
                          {task.id} • {task.type} • Due {task.dueDate}
                        </div>
                      </div>
                      <div className="flex flex-col items-end gap-1 shrink-0">
                        <span
                          className={`px-2 py-0.5 rounded text-xs font-medium border ${
                            PRIORITY_BADGE_CLASSES[task.priority] ||
                            'text-[#9ca3af] bg-[#14171d] border-[#1f242d]'
                          }`}
                        >
                          {task.priority}
                        </span>
                        <span className="text-[11px] text-[#9ca3af]">
                          {task.completed ? 'Completed' : 'Pending'}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
