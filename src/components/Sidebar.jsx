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
  const [collapsed, setCollapsed] = useState(true);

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
      } bg-[#141619] border-r border-white/[0.08] flex flex-col justify-between transition-all duration-200 shrink-0 min-h-screen h-full relative`}
    >
      {/* Top Brand + Nav */}
      <div>
        <div
          className={`h-16 border-b border-white/[0.08] flex items-center relative ${
            !isMobileDrawer && collapsed ? 'justify-center px-2' : 'justify-between px-4'
          }`}
        >
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-[#f97316] accent-btn flex items-center justify-center shrink-0">
              <Factory className="w-5 h-5 text-white" />
            </div>
            {(isMobileDrawer || !collapsed) && (
              <div className="leading-tight overflow-hidden">
                <span className="font-semibold text-base tracking-tight text-white block whitespace-nowrap">
                  Factory<span className="text-[#f97316]">Pulse</span>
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
                  ? 'absolute -right-3 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-[#141619] border border-white/[0.12] text-slate-300 hover:text-white hover:border-[#f97316] flex items-center justify-center transition-colors z-30'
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

        <div className="px-3 pt-5 pb-2">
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
                  className={`group relative w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors focus:outline-none ${
                    isActive
                      ? 'bg-[#f97316]/12 text-[#f97316] border border-[#f97316]/30'
                      : 'text-slate-400 hover:text-white hover:bg-white/[0.04] border border-transparent'
                  }`}
                >
                  <Icon
                    className={`w-[18px] h-[18px] shrink-0 transition-colors ${
                      isActive ? 'text-[#f97316]' : 'text-slate-400 group-hover:text-white'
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
      <div className="p-3 border-t border-white/[0.08]">
        <div className="bg-white/[0.03] border border-white/[0.08] rounded-lg p-3 flex items-center gap-3">
          <span className="w-2 h-2 rounded-full bg-[#f97316] shrink-0" />
          {(isMobileDrawer || !collapsed) && (
            <div className="overflow-hidden">
              <p className="text-xs font-semibold text-white truncate">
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
