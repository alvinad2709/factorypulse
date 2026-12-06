import { useState, useMemo } from 'react';
import {
  Wrench,
  CheckCircle2,
  ShieldAlert,
  ShieldCheck,
  Plus,
  Check,
  Clock,
  MapPin,
  Cpu,
  User,
  X,
} from 'lucide-react';
import { useFactory } from '../context/FactoryContext';

const TASK_FILTERS = ['All', 'Pending', 'Completed'];
const INCIDENT_FILTERS = ['All', 'Open', 'Resolved'];

const SEVERITY_TIER_CLASSES = {
  Critical:
    'bg-red-600/30 text-red-200 border border-red-500 font-bold uppercase tracking-wider shadow-[0_0_12px_rgba(239,68,68,0.35)]',
  High: 'bg-orange-500/15 text-orange-400 border border-orange-500/40 font-semibold',
  Medium: 'bg-amber-500/15 text-amber-300 border border-amber-500/30 font-medium',
  Low: 'bg-zinc-500/15 text-zinc-400 border border-zinc-500/30',
};

function SeverityBadge({ level }) {
  const classes =
    SEVERITY_TIER_CLASSES[level] || 'bg-zinc-500/15 text-zinc-400 border border-zinc-500/30';
  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded text-xs ${classes}`}
    >
      {level === 'Critical' && (
        <span className="inline-block w-2 h-2 rounded-full bg-red-500 animate-pulse mr-1.5" />
      )}
      {level}
    </span>
  );
}

export default function MaintenanceSafety() {
  const {
    maintenanceTasks,
    safetyIncidents,
    machines,
    workers,
    addMaintenanceTask,
    toggleMaintenanceComplete,
    reportSafetyIncident,
    resolveSafetyIncident,
    currentUser,
  } = useFactory();

  const [taskFilter, setTaskFilter] = useState('All');
  const [incidentFilter, setIncidentFilter] = useState('All');

  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [taskForm, setTaskForm] = useState({
    title: '',
    machineId: machines[0]?.id || 'M-01',
    priority: 'Medium',
    dueDate: '2026-12-06 20:00',
    technicianId: '',
  });

  const [isIncidentModalOpen, setIsIncidentModalOpen] = useState(false);
  const [incidentForm, setIncidentForm] = useState({
    severity: 'Critical',
    location: '',
    machineId: '',
    description: '',
  });

  const isTaskCompleted = (t) => Boolean(t.completed) || t.status === 'Completed';

  // KPIs
  const pendingTasksCount = maintenanceTasks.filter((t) => !isTaskCompleted(t)).length;
  const completedTasksCount = maintenanceTasks.filter((t) => isTaskCompleted(t)).length;
  const openIncidentsCount = safetyIncidents.filter((s) => !s.resolved).length;
  const resolvedIncidentsCount = safetyIncidents.filter((s) => s.resolved).length;

  const filteredTasks = useMemo(() => {
    return maintenanceTasks.filter((t) => {
      if (taskFilter === 'Pending') return !isTaskCompleted(t);
      if (taskFilter === 'Completed') return isTaskCompleted(t);
      return true;
    });
  }, [maintenanceTasks, taskFilter]);

  const filteredIncidents = useMemo(() => {
    return safetyIncidents.filter((s) => {
      if (incidentFilter === 'Open') return !s.resolved;
      if (incidentFilter === 'Resolved') return s.resolved;
      return true;
    });
  }, [safetyIncidents, incidentFilter]);

  const getMachineName = (machineId) => {
    const m = machines.find((item) => item.id === machineId);
    return m ? m.name : machineId;
  };

  const getTechnicianName = (technicianId) => {
    if (!technicianId) return null;
    const w = workers.find((item) => item.id === technicianId);
    return w ? w.name : technicianId;
  };

  const handleTaskSubmit = (e) => {
    e.preventDefault();
    if (!taskForm.title.trim()) return;
    addMaintenanceTask({
      title: taskForm.title.trim(),
      machineId: taskForm.machineId,
      priority: taskForm.priority,
      dueDate: taskForm.dueDate.trim() || '2026-12-06 20:00',
      type: 'Scheduled',
      ...(taskForm.technicianId ? { technicianId: taskForm.technicianId } : {}),
    });
    setTaskForm({
      title: '',
      machineId: machines[0]?.id || 'M-01',
      priority: 'Medium',
      dueDate: '2026-12-06 20:00',
      technicianId: '',
    });
    setIsTaskModalOpen(false);
  };

  const handleIncidentSubmit = (e) => {
    e.preventDefault();
    if (!incidentForm.location.trim() || !incidentForm.description.trim()) return;
    reportSafetyIncident({
      severity: incidentForm.severity,
      location: incidentForm.location.trim(),
      machineId: incidentForm.machineId || null,
      description: incidentForm.description.trim(),
    });
    setIncidentForm({
      severity: 'Critical',
      location: '',
      machineId: '',
      description: '',
    });
    setIsIncidentModalOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Top Summary Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="surface-card surface-card-hover rounded-2xl p-4">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
            <span>Pending Maintenance</span>
            <Wrench className="w-4 h-4 text-[#f97316]" />
          </div>
          <div className="text-2xl font-bold text-slate-100">{pendingTasksCount}</div>
        </div>

        <div className="surface-card surface-card-hover rounded-2xl p-4">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
            <span>Completed Tasks</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-bold text-emerald-400">
            {completedTasksCount}
          </div>
        </div>

        <div className="surface-card surface-card-hover rounded-2xl p-4">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
            <span>Open Safety Incidents</span>
            <ShieldAlert
              className={`w-4 h-4 ${
                openIncidentsCount > 0 ? 'text-rose-400' : 'text-slate-400'
              }`}
            />
          </div>
          <div
            className={`text-2xl font-bold ${
              openIncidentsCount > 0 ? 'text-rose-400' : 'text-slate-100'
            }`}
          >
            {openIncidentsCount}
          </div>
        </div>

        <div className="surface-card surface-card-hover rounded-2xl p-4">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
            <span>Resolved Incidents</span>
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-bold text-slate-100">
            {resolvedIncidentsCount}
          </div>
        </div>
      </div>

      {/* Main 2-Column Split Layout */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* Left Column — Maintenance Schedule & Work Orders */}
        <section className="surface-card surface-card-hover rounded-2xl p-5 flex flex-col gap-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-semibold text-slate-100">
                Maintenance Schedule & Work Orders
              </h2>
              <p className="text-xs text-slate-400">
                Preventive, predictive, and corrective fleet tasks
              </p>
            </div>
            <button
              type="button"
              onClick={() => setIsTaskModalOpen(true)}
              className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#f97316] hover:bg-[#ea580c] text-white text-xs font-medium transition-colors shrink-0 self-start sm:self-auto"
            >
              <Plus className="w-3.5 h-3.5" />
              Schedule Task
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {TASK_FILTERS.map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setTaskFilter(f)}
                className={`px-3 py-1 rounded-lg text-xs font-medium border transition-colors ${
                  taskFilter === f
                    ? 'bg-[#f97316] text-white border-[#f97316]'
                    : 'bg-white/[0.04] text-slate-400 border-white/[0.07] hover:text-slate-100'
                }`}
              >
                {f}
              </button>
            ))}
          </div>

          <div className="space-y-3">
            {filteredTasks.length === 0 ? (
              <div className="py-10 text-center text-sm text-slate-400">
                No maintenance tasks in this view.
              </div>
            ) : (
              filteredTasks.map((task) => {
                const techName = getTechnicianName(task.technicianId);
                const completed = isTaskCompleted(task);
                const isCriticalPending = !completed && task.priority === 'Critical';
                return (
                  <div
                    key={task.id}
                    className={`bg-white/[0.04] border border-white/[0.07] rounded-lg p-4 flex items-start gap-3.5 ${
                      isCriticalPending ? 'border-l-4 border-l-red-500' : ''
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => toggleMaintenanceComplete(task.id)}
                      aria-label={`Toggle ${task.title}`}
                      className={`mt-0.5 w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-colors ${
                        completed
                          ? 'bg-emerald-500/20 border-emerald-500/50 text-emerald-400'
                          : 'bg-[#0e1218] border-[#2c3340] hover:border-[#f97316]'
                      }`}
                    >
                      {completed && <Check className="w-3.5 h-3.5" />}
                    </button>

                    <div className="min-w-0 flex-1 space-y-1.5">
                      <div className="flex items-center justify-between gap-2 flex-wrap">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-mono text-[#f97316]">
                            {task.id}
                          </span>
                          {task.type && (
                            <span className="text-[11px] text-slate-400">
                              • {task.type}
                            </span>
                          )}
                        </div>
                        <SeverityBadge level={task.priority} />
                      </div>

                      <p
                        className={`text-sm font-medium ${
                          completed
                            ? 'text-slate-400 line-through'
                            : 'text-slate-100'
                        }`}
                      >
                        {task.title}
                      </p>

                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-400">
                        <span className="inline-flex items-center gap-1">
                          <Cpu className="w-3.5 h-3.5 text-[#f97316]" />
                          {task.machineId} — {getMachineName(task.machineId)}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5" />
                          Due: {task.dueDate}
                        </span>
                        {techName && (
                          <span className="inline-flex items-center gap-1">
                            <User className="w-3.5 h-3.5" />
                            {techName}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </section>

        {/* Right Column — Safety & Compliance Incident Log */}
        <section className="surface-card surface-card-hover rounded-2xl p-5 flex flex-col gap-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-semibold text-slate-100">
                Safety & Compliance Incident Log
              </h2>
              <p className="text-xs text-slate-400">
                Floor hazards, thermal breaches, and resolution tracking
              </p>
            </div>
            <button
              type="button"
              onClick={() => setIsIncidentModalOpen(true)}
              className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#f43f5e] hover:bg-rose-600 text-white text-xs font-medium transition-colors shrink-0 self-start sm:self-auto"
            >
              <Plus className="w-3.5 h-3.5" />
              Report Incident
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {INCIDENT_FILTERS.map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setIncidentFilter(f)}
                className={`px-3 py-1 rounded-lg text-xs font-medium border transition-colors ${
                  incidentFilter === f
                    ? 'bg-[#f97316] text-white border-[#f97316]'
                    : 'bg-white/[0.04] text-slate-400 border-white/[0.07] hover:text-slate-100'
                }`}
              >
                {f}
              </button>
            ))}
          </div>

          <div className="space-y-3">
            {filteredIncidents.length === 0 ? (
              <div className="py-10 text-center text-sm text-slate-400">
                No safety incidents in this view.
              </div>
            ) : (
              filteredIncidents.map((inc) => {
                const isCriticalOpen = !inc.resolved && inc.severity === 'Critical';
                return (
                <div
                  key={inc.id}
                  className={`bg-white/[0.04] border border-white/[0.07] rounded-lg p-4 space-y-2.5 ${
                    isCriticalOpen ? 'border-l-4 border-l-red-500' : ''
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-xs font-mono text-[#f97316]">
                        {inc.id}
                      </span>
                      <SeverityBadge level={inc.severity} />
                      {inc.machineId && (
                        <span className="px-2 py-0.5 rounded text-xs font-mono bg-[#0e1218] text-slate-100 border border-white/[0.07]">
                          {inc.machineId}
                        </span>
                      )}
                    </div>

                    <span
                      className={`px-2 py-0.5 rounded text-xs font-medium border ${
                        inc.resolved
                          ? 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20'
                          : 'text-rose-400 bg-rose-500/10 border-rose-500/20'
                      }`}
                    >
                      {inc.resolved ? 'Resolved' : 'Open'}
                    </span>
                  </div>

                  <p className="text-sm text-slate-100">{inc.description}</p>

                  <div className="flex items-center justify-between gap-3 pt-1 flex-wrap">
                    <div className="flex items-center gap-3 text-xs text-slate-400">
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-[#f97316]" />
                        {inc.location}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" />
                        {inc.timestamp}
                      </span>
                    </div>

                    {!inc.resolved &&
                      (currentUser?.role === 'worker' ? (
                        <span className="px-2.5 py-1 rounded-md bg-[#0e1218] text-[11px] font-medium text-slate-400 border border-white/[0.07]">
                          Awaiting Admin Sign-off
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => resolveSafetyIncident(inc.id)}
                          className="px-3 py-1 rounded-md bg-[#0e1218] hover:bg-emerald-500/20 text-xs font-medium text-emerald-400 border border-white/[0.07] hover:border-emerald-500/40 transition-colors"
                        >
                          Mark Resolved
                        </button>
                      ))}
                  </div>
                </div>
                );
              })
            )}
          </div>
        </section>
      </div>

      {/* Schedule Maintenance Modal */}
      {isTaskModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <div className="surface-card surface-card-hover rounded-2xl w-full max-w-lg p-6 space-y-5">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-semibold text-slate-100">
                Schedule Maintenance Task
              </h3>
              <button
                type="button"
                onClick={() => setIsTaskModalOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-100 hover:bg-white/[0.04]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleTaskSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">
                  Task Title *
                </label>
                <input
                  type="text"
                  required
                  value={taskForm.title}
                  onChange={(e) =>
                    setTaskForm((prev) => ({ ...prev, title: e.target.value }))
                  }
                  placeholder="e.g. Coolant Pump Pressure Check"
                  className="w-full px-3 py-2 rounded-lg bg-white/[0.04] border border-white/[0.07] text-sm text-slate-100 placeholder-[#9ca3af] focus:outline-none focus:border-[#f97316]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1">
                    Machine
                  </label>
                  <select
                    value={taskForm.machineId}
                    onChange={(e) =>
                      setTaskForm((prev) => ({ ...prev, machineId: e.target.value }))
                    }
                    className="w-full px-3 py-2 rounded-lg bg-white/[0.04] border border-white/[0.07] text-sm text-slate-100 focus:outline-none focus:border-[#f97316]"
                  >
                    {machines.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.id} — {m.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1">
                    Priority
                  </label>
                  <select
                    value={taskForm.priority}
                    onChange={(e) =>
                      setTaskForm((prev) => ({ ...prev, priority: e.target.value }))
                    }
                    className="w-full px-3 py-2 rounded-lg bg-white/[0.04] border border-white/[0.07] text-sm text-slate-100 focus:outline-none focus:border-[#f97316]"
                  >
                    <option value="Critical">Critical</option>
                    <option value="High">High</option>
                    <option value="Medium">Medium</option>
                    <option value="Low">Low</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1">
                    Due Window / Date
                  </label>
                  <input
                    type="text"
                    value={taskForm.dueDate}
                    onChange={(e) =>
                      setTaskForm((prev) => ({ ...prev, dueDate: e.target.value }))
                    }
                    className="w-full px-3 py-2 rounded-lg bg-white/[0.04] border border-white/[0.07] text-sm text-slate-100 focus:outline-none focus:border-[#f97316]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1">
                    Technician (Optional)
                  </label>
                  <select
                    value={taskForm.technicianId}
                    onChange={(e) =>
                      setTaskForm((prev) => ({ ...prev, technicianId: e.target.value }))
                    }
                    className="w-full px-3 py-2 rounded-lg bg-white/[0.04] border border-white/[0.07] text-sm text-slate-100 focus:outline-none focus:border-[#f97316]"
                  >
                    <option value="">Unassigned</option>
                    {workers.map((w) => (
                      <option key={w.id} value={w.id}>
                        {w.name} ({w.role})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-2 border-t border-white/[0.07]">
                <button
                  type="button"
                  onClick={() => setIsTaskModalOpen(false)}
                  className="px-4 py-2 rounded-lg bg-white/[0.04] hover:bg-[#1f242d] text-sm text-slate-400 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-[#f97316] hover:bg-[#ea580c] text-white text-sm font-medium transition-colors"
                >
                  Schedule Task
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Report Safety Incident Modal */}
      {isIncidentModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <div className="surface-card surface-card-hover rounded-2xl w-full max-w-lg p-6 space-y-5">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-semibold text-slate-100">
                Report Safety Incident
              </h3>
              <button
                type="button"
                onClick={() => setIsIncidentModalOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-100 hover:bg-white/[0.04]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleIncidentSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1">
                    Severity
                  </label>
                  <select
                    value={incidentForm.severity}
                    onChange={(e) =>
                      setIncidentForm((prev) => ({ ...prev, severity: e.target.value }))
                    }
                    className="w-full px-3 py-2 rounded-lg bg-white/[0.04] border border-white/[0.07] text-sm text-slate-100 focus:outline-none focus:border-[#f97316]"
                  >
                    <option value="Critical">Critical</option>
                    <option value="Medium">Medium</option>
                    <option value="Low">Low</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1">
                    Related Machine (Optional)
                  </label>
                  <select
                    value={incidentForm.machineId}
                    onChange={(e) =>
                      setIncidentForm((prev) => ({ ...prev, machineId: e.target.value }))
                    }
                    className="w-full px-3 py-2 rounded-lg bg-white/[0.04] border border-white/[0.07] text-sm text-slate-100 focus:outline-none focus:border-[#f97316]"
                  >
                    <option value="">None / General Floor</option>
                    {machines.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.id} — {m.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">
                  Location *
                </label>
                <input
                  type="text"
                  required
                  value={incidentForm.location}
                  onChange={(e) =>
                    setIncidentForm((prev) => ({ ...prev, location: e.target.value }))
                  }
                  placeholder="e.g. Line A — Bay 1"
                  className="w-full px-3 py-2 rounded-lg bg-white/[0.04] border border-white/[0.07] text-sm text-slate-100 placeholder-[#9ca3af] focus:outline-none focus:border-[#f97316]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">
                  Description *
                </label>
                <textarea
                  required
                  rows={3}
                  value={incidentForm.description}
                  onChange={(e) =>
                    setIncidentForm((prev) => ({
                      ...prev,
                      description: e.target.value,
                    }))
                  }
                  placeholder="Describe the hazard, equipment involved, and immediate containment..."
                  className="w-full px-3 py-2 rounded-lg bg-white/[0.04] border border-white/[0.07] text-sm text-slate-100 placeholder-[#9ca3af] focus:outline-none focus:border-[#f97316]"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-2 border-t border-white/[0.07]">
                <button
                  type="button"
                  onClick={() => setIsIncidentModalOpen(false)}
                  className="px-4 py-2 rounded-lg bg-white/[0.04] hover:bg-[#1f242d] text-sm text-slate-400 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-[#f43f5e] hover:bg-rose-600 text-white text-sm font-medium transition-colors"
                >
                  Submit Incident
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
