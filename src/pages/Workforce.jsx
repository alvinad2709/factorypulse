import { useState, useMemo } from 'react';
import {
  Users,
  UserCheck,
  UserMinus,
  Award,
  Plus,
  Search,
  AlertTriangle,
  X,
  Check,
} from 'lucide-react';
import { useFactory } from '../context/FactoryContext';

const ALL_CERTIFICATIONS = [
  'CNC-L1',
  'CNC-L2',
  'Weld-Auto',
  'Assembly-L1',
  'Pack-Auto',
  'High-Voltage',
  'Hydraulics',
  'Safety-ISO',
];

const SHIFT_OPTIONS = ['All', 'Morning', 'Evening', 'Night'];
const STATUS_OPTIONS = ['All', 'Active', 'On Break', 'Off Duty'];

const STATUS_BADGE_CLASSES = {
  Active: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20',
  'On Break': 'text-amber-400 bg-amber-500/10 border-amber-500/20',
  'Off Duty': 'text-zinc-400 bg-zinc-500/10 border-zinc-500/20',
};

const SKILL_BADGE_CLASSES = {
  Lead: 'text-[#f97316] bg-[#f97316]/10 border-[#f97316]/30',
  Senior: 'text-sky-400 bg-sky-500/10 border-sky-500/20',
  Mid: 'text-indigo-400 bg-indigo-500/10 border-indigo-500/20',
  Junior: 'text-zinc-300 bg-zinc-500/10 border-zinc-500/20',
};

const INITIAL_FORM = {
  name: '',
  role: '',
  skillLevel: 'Mid',
  shift: 'Morning',
  status: 'Active',
  certifications: ['Safety-ISO'],
};

export default function Workforce() {
  const { workers, machines, assignWorkerToMachine, addWorker } = useFactory();

  const [searchQuery, setSearchQuery] = useState('');
  const [shiftFilter, setShiftFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState(INITIAL_FORM);

  const totalRoster = workers.length;
  const activeOnShift = workers.filter((w) => w.status === 'Active').length;
  const unassignedActive = workers.filter(
    (w) => w.status === 'Active' && !w.assignedMachineId
  ).length;
  const seniorLeadCount = workers.filter(
    (w) => w.skillLevel === 'Senior' || w.skillLevel === 'Lead'
  ).length;

  const filteredWorkers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return workers.filter((w) => {
      if (shiftFilter !== 'All' && w.shift !== shiftFilter) return false;
      if (statusFilter !== 'All' && w.status !== statusFilter) return false;
      if (!q) return true;
      return (
        w.name.toLowerCase().includes(q) ||
        w.id.toLowerCase().includes(q) ||
        w.role.toLowerCase().includes(q)
      );
    });
  }, [workers, searchQuery, shiftFilter, statusFilter]);

  const toggleCertification = (cert) => {
    setFormData((prev) => {
      const exists = prev.certifications.includes(cert);
      return {
        ...prev,
        certifications: exists
          ? prev.certifications.filter((c) => c !== cert)
          : [...prev.certifications, cert],
      };
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.role.trim()) return;
    addWorker({
      name: formData.name.trim(),
      role: formData.role.trim(),
      skillLevel: formData.skillLevel,
      shift: formData.shift,
      status: formData.status,
      certifications: formData.certifications,
      assignedMachineId: null,
    });
    setFormData(INITIAL_FORM);
    setIsModalOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Top Summary Strip + Action */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 flex-1">
          <div className="surface-card surface-card-hover rounded-2xl p-4">
            <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
              <span>Total Roster</span>
              <Users className="w-4 h-4 text-[#f97316]" />
            </div>
            <div className="text-xl font-bold text-slate-100">{totalRoster}</div>
          </div>

          <div className="surface-card surface-card-hover rounded-2xl p-4">
            <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
              <span>Active On-Shift</span>
              <UserCheck className="w-4 h-4 text-emerald-400" />
            </div>
            <div className="text-xl font-bold text-slate-100">{activeOnShift}</div>
          </div>

          <div className="surface-card surface-card-hover rounded-2xl p-4">
            <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
              <span>Unassigned Active</span>
              <UserMinus className="w-4 h-4 text-amber-400" />
            </div>
            <div className="text-xl font-bold text-slate-100">{unassignedActive}</div>
          </div>

          <div className="surface-card surface-card-hover rounded-2xl p-4">
            <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
              <span>Senior / Lead</span>
              <Award className="w-4 h-4 text-sky-400" />
            </div>
            <div className="text-xl font-bold text-slate-100">{seniorLeadCount}</div>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setIsModalOpen(true)}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#f97316] hover:bg-[#ea580c] text-white text-sm font-medium transition-colors shrink-0 self-start lg:self-center"
        >
          <Plus className="w-4 h-4" />
          Add Operator
        </button>
      </div>

      {/* Search & Filter Bar */}
      <div className="surface-card surface-card-hover rounded-2xl p-4 flex flex-col xl:flex-row xl:items-center gap-4">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by name, ID, or role..."
            className="w-full pl-9 pr-3 py-2 rounded-lg bg-white/[0.04] border border-white/[0.07] text-sm text-slate-100 placeholder-[#9ca3af] focus:outline-none focus:border-[#f97316]"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs text-slate-400 mr-1">Shift:</span>
          {SHIFT_OPTIONS.map((shift) => (
            <button
              key={shift}
              type="button"
              onClick={() => setShiftFilter(shift)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                shiftFilter === shift
                  ? 'bg-[#f97316] text-white border-[#f97316]'
                  : 'bg-white/[0.04] text-slate-400 border-white/[0.07] hover:text-slate-100'
              }`}
            >
              {shift}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs text-slate-400 mr-1">Status:</span>
          {STATUS_OPTIONS.map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => setStatusFilter(status)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                statusFilter === status
                  ? 'bg-[#f97316] text-white border-[#f97316]'
                  : 'bg-white/[0.04] text-slate-400 border-white/[0.07] hover:text-slate-100'
              }`}
            >
              {status}
            </button>
          ))}
        </div>
      </div>

      {/* Workforce Roster Table */}
      <div className="surface-card surface-card-hover rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-white/[0.07] text-xs uppercase tracking-wider text-slate-400 bg-[#0e1218]">
                <th className="py-3.5 px-4 font-medium">Operator</th>
                <th className="py-3.5 px-4 font-medium">Skill Level</th>
                <th className="py-3.5 px-4 font-medium">Shift</th>
                <th className="py-3.5 px-4 font-medium">Status</th>
                <th className="py-3.5 px-4 font-medium">Certifications</th>
                <th className="py-3.5 px-4 font-medium min-w-[270px]">Machine Assignment</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1f242d] text-sm">
              {filteredWorkers.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-sm text-slate-400">
                    No operators match the current search or filter criteria.
                  </td>
                </tr>
              ) : (
                filteredWorkers.map((worker) => {
                  const assignedMachine = machines.find(
                    (m) => m.id === worker.assignedMachineId
                  );
                  const lacksCert =
                    assignedMachine &&
                    !worker.certifications.includes(assignedMachine.requiredCert);

                  return (
                    <tr
                      key={worker.id}
                      className="hover:bg-white/[0.04]/50 transition-colors align-top"
                    >
                      <td className="py-3.5 px-4">
                        <div className="font-medium text-slate-100">{worker.name}</div>
                        <div className="text-xs text-slate-400 mt-0.5">
                          <span className="text-[#f97316] font-mono">{worker.id}</span> •{' '}
                          {worker.role}
                        </div>
                      </td>

                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center px-2 py-0.5 rounded-md text-xs font-medium border ${
                            SKILL_BADGE_CLASSES[worker.skillLevel] ||
                            'text-zinc-300 bg-zinc-500/10 border-zinc-500/20'
                          }`}
                        >
                          {worker.skillLevel}
                        </span>
                      </td>

                      <td className="py-3.5 px-4 text-xs text-slate-100 whitespace-nowrap">
                        {worker.shift}
                      </td>

                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center px-2 py-0.5 rounded-md text-xs font-medium border ${
                            STATUS_BADGE_CLASSES[worker.status] ||
                            'text-zinc-400 bg-zinc-500/10 border-zinc-500/20'
                          }`}
                        >
                          {worker.status}
                        </span>
                      </td>

                      <td className="py-3.5 px-4">
                        <div className="flex flex-wrap gap-1.5">
                          {worker.certifications.map((cert) => (
                            <span
                              key={cert}
                              className="px-2 py-0.5 rounded text-xs bg-white/[0.04] text-slate-100 border border-white/[0.07]"
                            >
                              {cert}
                            </span>
                          ))}
                        </div>
                      </td>

                      <td className="py-3.5 px-4">
                        <select
                          value={worker.assignedMachineId || ''}
                          onChange={(e) =>
                            assignWorkerToMachine(worker.id, e.target.value || null)
                          }
                          className="w-full px-2.5 py-1.5 rounded-lg bg-white/[0.04] border border-white/[0.07] text-xs text-slate-100 focus:outline-none focus:border-[#f97316]"
                        >
                          <option value="">Unassigned (Floor Float)</option>
                          {machines.map((m) => {
                            const isQualified = worker.certifications.includes(
                              m.requiredCert
                            );
                            return (
                              <option key={m.id} value={m.id}>
                                {m.id} — {m.name} ({m.requiredCert}){' '}
                                {isQualified ? '✓ Qualified' : '(Cert Required)'}
                              </option>
                            );
                          })}
                        </select>
                        {lacksCert && (
                          <div className="mt-1.5 inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-medium text-amber-400 bg-amber-500/10 border border-amber-500/20">
                            <AlertTriangle className="w-3 h-3 shrink-0" />
                            Requires {assignedMachine.requiredCert} certification
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Operator Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <div className="surface-card surface-card-hover rounded-2xl w-full max-w-lg p-6 space-y-5">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-semibold text-slate-100">
                Add New Operator
              </h3>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-100 hover:bg-white/[0.04]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) =>
                      setFormData((prev) => ({ ...prev, name: e.target.value }))
                    }
                    placeholder="e.g. Siddharth Rao"
                    className="w-full px-3 py-2 rounded-lg bg-white/[0.04] border border-white/[0.07] text-sm text-slate-100 placeholder-[#9ca3af] focus:outline-none focus:border-[#f97316]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1">
                    Role *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.role}
                    onChange={(e) =>
                      setFormData((prev) => ({ ...prev, role: e.target.value }))
                    }
                    placeholder="e.g. CNC Specialist"
                    className="w-full px-3 py-2 rounded-lg bg-white/[0.04] border border-white/[0.07] text-sm text-slate-100 placeholder-[#9ca3af] focus:outline-none focus:border-[#f97316]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1">
                    Skill Level
                  </label>
                  <select
                    value={formData.skillLevel}
                    onChange={(e) =>
                      setFormData((prev) => ({ ...prev, skillLevel: e.target.value }))
                    }
                    className="w-full px-3 py-2 rounded-lg bg-white/[0.04] border border-white/[0.07] text-sm text-slate-100 focus:outline-none focus:border-[#f97316]"
                  >
                    <option value="Junior">Junior</option>
                    <option value="Mid">Mid</option>
                    <option value="Senior">Senior</option>
                    <option value="Lead">Lead</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1">
                    Shift
                  </label>
                  <select
                    value={formData.shift}
                    onChange={(e) =>
                      setFormData((prev) => ({ ...prev, shift: e.target.value }))
                    }
                    className="w-full px-3 py-2 rounded-lg bg-white/[0.04] border border-white/[0.07] text-sm text-slate-100 focus:outline-none focus:border-[#f97316]"
                  >
                    <option value="Morning">Morning</option>
                    <option value="Evening">Evening</option>
                    <option value="Night">Night</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1">
                    Status
                  </label>
                  <select
                    value={formData.status}
                    onChange={(e) =>
                      setFormData((prev) => ({ ...prev, status: e.target.value }))
                    }
                    className="w-full px-3 py-2 rounded-lg bg-white/[0.04] border border-white/[0.07] text-sm text-slate-100 focus:outline-none focus:border-[#f97316]"
                  >
                    <option value="Active">Active</option>
                    <option value="On Break">On Break</option>
                    <option value="Off Duty">Off Duty</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-400 mb-2">
                  Certifications
                </label>
                <div className="flex flex-wrap gap-2">
                  {ALL_CERTIFICATIONS.map((cert) => {
                    const selected = formData.certifications.includes(cert);
                    return (
                      <button
                        key={cert}
                        type="button"
                        onClick={() => toggleCertification(cert)}
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium border transition-colors ${
                          selected
                            ? 'bg-[#f97316]/15 text-[#f97316] border-[#f97316]/40'
                            : 'bg-white/[0.04] text-slate-400 border-white/[0.07] hover:text-slate-100'
                        }`}
                      >
                        {selected && <Check className="w-3 h-3" />}
                        {cert}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-2 border-t border-white/[0.07]">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-lg bg-white/[0.04] hover:bg-[#1f242d] text-sm text-slate-400 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-[#f97316] hover:bg-[#ea580c] text-white text-sm font-medium transition-colors"
                >
                  Add Operator
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
