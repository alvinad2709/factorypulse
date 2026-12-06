import { useState, useMemo } from 'react';
import {
  ClipboardList,
  PackageCheck,
  AlertTriangle,
  CheckCircle2,
  Plus,
  Search,
  Clock,
  Users,
  X,
  Check,
} from 'lucide-react';
import { useFactory } from '../context/FactoryContext';

const STATUS_FILTERS = ['All', 'In Progress', 'Delayed', 'Completed'];

const PRODUCTION_LINES = [
  'Line A — Precision',
  'Line B — Sub-Assembly',
  'Line C — Packaging',
];

const STATUS_BADGE_CLASSES = {
  Completed: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20',
  Delayed: 'text-rose-400 bg-rose-500/10 border-rose-500/20',
  'In Progress': 'text-amber-400 bg-amber-500/10 border-amber-500/20',
};

const INITIAL_ORDER_FORM = {
  productName: '',
  line: 'Line A — Precision',
  targetUnits: 200,
  deadline: '2026-12-06 22:00',
  assignedWorkerIds: [],
};

export default function Production() {
  const { productionOrders, workers, logProductionOutput, addProductionOrder, currentUser } =
    useFactory();

  const [statusFilter, setStatusFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [customInputs, setCustomInputs] = useState({});
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState(INITIAL_ORDER_FORM);

  // KPIs
  const totalOrders = productionOrders.length;
  const totalCompleted = productionOrders.reduce((sum, o) => sum + o.completedUnits, 0);
  const totalTarget = productionOrders.reduce((sum, o) => sum + o.targetUnits, 0);
  const overallPct =
    totalTarget > 0 ? Math.min(100, Math.round((totalCompleted / totalTarget) * 100)) : 0;
  const activeDelayedCount = productionOrders.filter(
    (o) => o.status === 'In Progress' || o.status === 'Delayed'
  ).length;
  const delayedCount = productionOrders.filter((o) => o.status === 'Delayed').length;
  const completedCount = productionOrders.filter((o) => o.status === 'Completed').length;

  const filteredOrders = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return productionOrders.filter((order) => {
      if (statusFilter !== 'All' && order.status !== statusFilter) return false;
      if (!q) return true;
      return (
        order.id.toLowerCase().includes(q) ||
        order.productName.toLowerCase().includes(q) ||
        order.line.toLowerCase().includes(q)
      );
    });
  }, [productionOrders, statusFilter, searchQuery]);

  const handleCustomLog = (orderId) => {
    const qty = Number(customInputs[orderId]);
    if (!qty || qty <= 0) return;
    logProductionOutput(orderId, qty);
    setCustomInputs((prev) => ({ ...prev, [orderId]: '' }));
  };

  const toggleWorkerSelection = (workerId) => {
    setFormData((prev) => {
      const exists = prev.assignedWorkerIds.includes(workerId);
      return {
        ...prev,
        assignedWorkerIds: exists
          ? prev.assignedWorkerIds.filter((id) => id !== workerId)
          : [...prev.assignedWorkerIds, workerId],
      };
    });
  };

  const handleCreateOrder = (e) => {
    e.preventDefault();
    if (!formData.productName.trim() || Number(formData.targetUnits) < 1) return;
    addProductionOrder({
      productName: formData.productName.trim(),
      line: formData.line,
      targetUnits: Number(formData.targetUnits),
      deadline: formData.deadline.trim() || '2026-12-06 22:00',
      assignedWorkerIds: formData.assignedWorkerIds,
    });
    setFormData(INITIAL_ORDER_FORM);
    setIsModalOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Top Summary Strip + Primary Action */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 flex-1">
          <div className="surface-card surface-card-hover rounded-2xl p-4">
            <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
              <span>Total Batch Orders</span>
              <ClipboardList className="w-4 h-4 text-[#f97316]" />
            </div>
            <div className="text-xl font-bold text-slate-100">{totalOrders}</div>
          </div>

          <div className="surface-card surface-card-hover rounded-2xl p-4">
            <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
              <span>Shift Units Produced</span>
              <PackageCheck className="w-4 h-4 text-[#f97316]" />
            </div>
            <div className="text-xl font-bold text-slate-100">
              {totalCompleted.toLocaleString()}{' '}
              <span className="text-xs font-normal text-slate-400">
                / {totalTarget.toLocaleString()} ({overallPct}%)
              </span>
            </div>
          </div>

          <div className="surface-card surface-card-hover rounded-2xl p-4">
            <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
              <span>Active / Delayed</span>
              <AlertTriangle className="w-4 h-4 text-amber-400" />
            </div>
            <div className="text-xl font-bold text-slate-100">
              {activeDelayedCount}{' '}
              {delayedCount > 0 && (
                <span className="text-xs font-medium text-rose-400">
                  ({delayedCount} delayed)
                </span>
              )}
            </div>
          </div>

          <div className="surface-card surface-card-hover rounded-2xl p-4">
            <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
              <span>Completed Batches</span>
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            </div>
            <div className="text-xl font-bold text-emerald-400">{completedCount}</div>
          </div>
        </div>

        {currentUser?.role !== 'worker' && (
          <button
            type="button"
            onClick={() => setIsModalOpen(true)}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#f97316] hover:bg-[#ea580c] text-white text-sm font-medium transition-colors shrink-0 self-start lg:self-center"
          >
            <Plus className="w-4 h-4" />
            New Production Order
          </button>
        )}
      </div>

      {/* Filter & Search Bar */}
      <div className="surface-card surface-card-hover rounded-2xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by order ID, product, or line..."
            className="w-full pl-9 pr-3 py-2 rounded-lg bg-white/[0.04] border border-white/[0.07] text-sm text-slate-100 placeholder-[#9ca3af] focus:outline-none focus:border-[#f97316]"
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
                  : 'bg-white/[0.04] text-slate-400 border-white/[0.07] hover:text-slate-100'
              }`}
            >
              {status}
            </button>
          ))}
        </div>
      </div>

      {/* Production Batch Cards */}
      {filteredOrders.length === 0 ? (
        <div className="surface-card surface-card-hover rounded-2xl p-10 text-center text-sm text-slate-400">
          No production orders match the current filter or search query.
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {filteredOrders.map((order) => {
            const pct =
              order.targetUnits > 0
                ? Math.min(
                    100,
                    Math.round((order.completedUnits / order.targetUnits) * 100)
                  )
                : 0;
            const isCompleted = order.status === 'Completed';
            const assignedOperators = workers.filter((w) =>
              (order.assignedWorkerIds || []).includes(w.id)
            );

            return (
              <div
                key={order.id}
                className="surface-card surface-card-hover rounded-2xl p-5 flex flex-col justify-between gap-4"
              >
                <div className="space-y-4">
                  {/* Card Header */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 rounded text-xs font-mono font-semibold bg-white/[0.04] text-[#f97316] border border-white/[0.07]">
                          {order.id}
                        </span>
                        <span className="text-xs text-slate-400 truncate">
                          {order.line}
                        </span>
                      </div>
                      <h3 className="text-base font-semibold text-slate-100 mt-1.5">
                        {order.productName}
                      </h3>
                    </div>
                    <span
                      className={`shrink-0 inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-medium border ${
                        STATUS_BADGE_CLASSES[order.status] ||
                        'text-slate-400 bg-white/[0.04] border-white/[0.07]'
                      }`}
                    >
                      {order.status}
                    </span>
                  </div>

                  {/* Target vs. Completed Progress */}
                  <div>
                    <div className="flex items-center justify-between text-xs mb-1.5">
                      <span className="text-slate-400">
                        <span className="text-slate-100 font-semibold">
                          {order.completedUnits.toLocaleString()}
                        </span>{' '}
                        / {order.targetUnits.toLocaleString()} units
                      </span>
                      <span
                        className={`font-semibold ${
                          isCompleted ? 'text-emerald-400' : 'text-[#f97316]'
                        }`}
                      >
                        {pct}%
                      </span>
                    </div>
                    <div className="w-full h-3 bg-white/[0.04] rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${
                          isCompleted ? 'bg-[#10b981]' : 'bg-[#f97316]'
                        }`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>

                  {/* Metadata Row: Deadline + Assigned Operators */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
                    <div className="flex items-center gap-1.5 text-xs text-slate-400">
                      <Clock className="w-3.5 h-3.5 text-[#f97316]" />
                      <span>Deadline: {order.deadline}</span>
                    </div>

                    <div className="flex items-center gap-1.5 flex-wrap">
                      <Users className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      {assignedOperators.length === 0 ? (
                        <span className="text-xs text-slate-400">Unassigned</span>
                      ) : (
                        assignedOperators.map((op) => (
                          <span
                            key={op.id}
                            className="px-2 py-0.5 rounded text-xs bg-white/[0.04] text-slate-100 border border-white/[0.07]"
                          >
                            {op.name}
                          </span>
                        ))
                      )}
                    </div>
                  </div>
                </div>

                {/* Inline Output Logger */}
                {!isCompleted && (
                  <div className="pt-3 border-t border-white/[0.07] flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs text-slate-400 mr-1">Log Output:</span>
                      {[10, 25, 50].map((qty) => (
                        <button
                          key={qty}
                          type="button"
                          onClick={() => logProductionOutput(order.id, qty)}
                          className="px-2.5 py-1 rounded-md bg-white/[0.04] hover:bg-[#f97316] text-xs font-medium text-slate-100 border border-white/[0.07] hover:border-[#f97316] transition-colors"
                        >
                          +{qty}
                        </button>
                      ))}
                    </div>

                    <div className="flex items-center gap-1.5">
                      <input
                        type="number"
                        min={1}
                        value={customInputs[order.id] ?? ''}
                        onChange={(e) =>
                          setCustomInputs((prev) => ({
                            ...prev,
                            [order.id]: e.target.value,
                          }))
                        }
                        placeholder="Qty"
                        className="w-20 px-2.5 py-1 rounded-md bg-white/[0.04] border border-white/[0.07] text-xs text-slate-100 placeholder-[#9ca3af] focus:outline-none focus:border-[#f97316]"
                      />
                      <button
                        type="button"
                        onClick={() => handleCustomLog(order.id)}
                        className="px-3 py-1 rounded-md bg-[#f97316] hover:bg-[#ea580c] text-white text-xs font-medium transition-colors"
                      >
                        Log
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* New Production Order Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <div className="surface-card surface-card-hover rounded-2xl w-full max-w-lg p-6 space-y-5">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-semibold text-slate-100">
                New Production Order
              </h3>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-100 hover:bg-white/[0.04]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateOrder} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">
                  Product Name *
                </label>
                <input
                  type="text"
                  required
                  value={formData.productName}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, productName: e.target.value }))
                  }
                  placeholder="e.g. Stator Core Assemblies"
                  className="w-full px-3 py-2 rounded-lg bg-white/[0.04] border border-white/[0.07] text-sm text-slate-100 placeholder-[#9ca3af] focus:outline-none focus:border-[#f97316]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1">
                    Production Line
                  </label>
                  <select
                    value={formData.line}
                    onChange={(e) =>
                      setFormData((prev) => ({ ...prev, line: e.target.value }))
                    }
                    className="w-full px-3 py-2 rounded-lg bg-white/[0.04] border border-white/[0.07] text-sm text-slate-100 focus:outline-none focus:border-[#f97316]"
                  >
                    {PRODUCTION_LINES.map((line) => (
                      <option key={line} value={line}>
                        {line}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1">
                    Target Units *
                  </label>
                  <input
                    type="number"
                    min={1}
                    required
                    value={formData.targetUnits}
                    onChange={(e) =>
                      setFormData((prev) => ({ ...prev, targetUnits: e.target.value }))
                    }
                    className="w-full px-3 py-2 rounded-lg bg-white/[0.04] border border-white/[0.07] text-sm text-slate-100 focus:outline-none focus:border-[#f97316]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">
                  Deadline
                </label>
                <input
                  type="text"
                  value={formData.deadline}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, deadline: e.target.value }))
                  }
                  className="w-full px-3 py-2 rounded-lg bg-white/[0.04] border border-white/[0.07] text-sm text-slate-100 focus:outline-none focus:border-[#f97316]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-400 mb-2">
                  Assign Operators
                </label>
                <div className="flex flex-wrap gap-2 max-h-36 overflow-y-auto">
                  {workers.map((w) => {
                    const selected = formData.assignedWorkerIds.includes(w.id);
                    return (
                      <button
                        key={w.id}
                        type="button"
                        onClick={() => toggleWorkerSelection(w.id)}
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium border transition-colors ${
                          selected
                            ? 'bg-[#f97316]/15 text-[#f97316] border-[#f97316]/40'
                            : 'bg-white/[0.04] text-slate-400 border-white/[0.07] hover:text-slate-100'
                        }`}
                      >
                        {selected && <Check className="w-3 h-3" />}
                        {w.name}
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
                  Create Order
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
