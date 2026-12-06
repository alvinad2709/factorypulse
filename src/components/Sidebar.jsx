import { useState } from 'react';
import {
  Factory,
  LayoutDashboard,
  Users,
  Cpu,
  Layers,
  ShieldAlert,
  Settings,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';

const NAV_ITEMS = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'workforce', label: 'Workforce', icon: Users },
  { id: 'machines', label: 'Machines', icon: Cpu },
  { id: 'production', label: 'Production', icon: Layers },
  { id: 'maintenance', label: 'Maintenance & Safety', icon: ShieldAlert },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export default function Sidebar({
  activeTab,
  setActiveTab,
  isMobileOpen = false,
  onCloseMobile,
  currentUser,
}) {
  const [collapsed, setCollapsed] = useState(false);

  const visibleNavItems =
    currentUser?.role === 'worker'
      ? NAV_ITEMS.filter((item) => item.id !== 'workforce')
      : NAV_ITEMS;

  const handleSelectTab = (tabId) => {
    setActiveTab(tabId);
    if (onCloseMobile) onCloseMobile();
  };

  const sidebarContent = (isMobileDrawer = false) => (
    <aside
      className={`${
        !isMobileDrawer && collapsed ? 'w-[76px]' : 'w-64'
      } bg-[#0b0e14]/95 backdrop-blur-xl border-r border-white/[0.06] flex flex-col justify-between transition-all duration-300 ease-out shrink-0 min-h-screen h-full relative`}
    >
      {/* Top Brand + Nav */}
      <div>
        <div
          className={`h-16 border-b border-white/[0.06] flex items-center relative ${
            !isMobileDrawer && collapsed ? 'justify-center px-2' : 'justify-between px-4'
          }`}
        >
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-orange-500 to-amber-600 flex items-center justify-center shrink-0 shadow-[0_0_20px_rgba(249,115,22,0.35)] ring-1 ring-white/20">
              <Factory className="w-5 h-5 text-white" />
            </div>
            {(isMobileDrawer || !collapsed) && (
              <div className="leading-tight overflow-hidden">
                <span className="font-bold text-base tracking-tight text-white block whitespace-nowrap">
                  Factory<span className="text-orange-400">Pulse</span>
                </span>
                <span className="text-[10px] font-mono text-slate-400 uppercase tracking-widest whitespace-nowrap">
                  Plant OS v1.0
                </span>
              </div>
            )}
          </div>

          {!isMobileDrawer && (
            <button
              onClick={() => setCollapsed(!collapsed)}
              title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              className={
                collapsed
                  ? 'absolute -right-3 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-[#0e1218] border border-white/[0.12] text-slate-300 hover:text-white hover:border-orange-500/50 flex items-center justify-center shadow-lg transition-colors z-30'
                  : 'p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/[0.06] transition-colors'
              }
            >
              {collapsed ? (
                <ChevronRight className="w-3.5 h-3.5" />
              ) : (
                <ChevronLeft className="w-4 h-4" />
              )}
            </button>
          )}
        </div>

        <div className="px-3 pt-4 pb-2">
          {(isMobileDrawer || !collapsed) && (
            <p className="px-3 mb-2 text-[10px] font-mono font-semibold uppercase tracking-widest text-slate-500">
              Operations
            </p>
          )}
          <nav className="space-y-1">
            {visibleNavItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;

              return (
                <button
                  key={item.id}
                  onClick={() => handleSelectTab(item.id)}
                  title={!isMobileDrawer && collapsed ? item.label : undefined}
                  className={`group relative w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${
                    isActive
                      ? 'bg-gradient-to-r from-orange-500/15 via-orange-500/5 to-transparent text-orange-400 border border-orange-500/25 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.05)]'
                      : 'text-slate-400 hover:text-slate-100 hover:bg-white/[0.04] border border-transparent'
                  }`}
                >
                  {isActive && (
                    <span className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-5 rounded-r-full bg-orange-500 shadow-[0_0_10px_#f97316]" />
                  )}
                  <Icon
                    className={`w-[18px] h-[18px] shrink-0 transition-colors ${
                      isActive ? 'text-orange-400' : 'text-slate-400 group-hover:text-slate-200'
                    }`}
                  />
                  {(isMobileDrawer || !collapsed) && (
                    <span className="truncate">{item.label}</span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>
      </div>

      {/* Bottom Plant Status */}
      <div className="p-3 border-t border-white/[0.06]">
        <div className="bg-white/[0.03] border border-white/[0.06] rounded-xl p-3 flex items-center gap-3">
          <span className="relative flex h-2.5 w-2.5 shrink-0">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500" />
          </span>
          {(isMobileDrawer || !collapsed) && (
            <div className="overflow-hidden">
              <p className="text-xs font-semibold text-slate-200 truncate">
                Floor Telemetry Ready
              </p>
              <p className="text-[11px] font-mono text-slate-400 truncate">
                Unit 04 • Morning Shift
              </p>
            </div>
          )}
        </div>
      </div>
    </aside>
  );

  return (
    <>
      <div className="hidden lg:flex shrink-0">{sidebarContent(false)}</div>

      {isMobileOpen && (
        <div className="fixed inset-0 z-40 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-sm"
            onClick={onCloseMobile}
          />
          <div className="relative z-10 h-full">{sidebarContent(true)}</div>
        </div>
      )}
    </>
  );
}
