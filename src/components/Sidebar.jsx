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
        !isMobileDrawer && collapsed ? 'w-20' : 'w-64'
      } bg-[#14171d] border-r border-[#1f242d] flex flex-col justify-between transition-all duration-200 shrink-0 min-h-screen h-full`}
    >
      {/* Top Brand + Nav */}
      <div>
        <div className="h-16 px-4 border-b border-[#1f242d] flex items-center justify-between">
          <div className="flex items-center gap-3 overflow-hidden">
            <div className="w-9 h-9 rounded-lg bg-[#f97316] flex items-center justify-center shrink-0">
              <Factory className="w-5 h-5 text-white" />
            </div>
            {(isMobileDrawer || !collapsed) && (
              <div className="leading-tight">
                <span className="font-bold text-base tracking-tight text-[#f3f4f6] block">
                  Factory<span className="text-[#f97316]">Pulse</span>
                </span>
                <span className="text-[11px] text-[#9ca3af] uppercase tracking-wider">
                  Plant OS v1.0
                </span>
              </div>
            )}
          </div>

          {!isMobileDrawer && (
            <button
              onClick={() => setCollapsed(!collapsed)}
              title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              className="p-1.5 rounded-lg text-[#9ca3af] hover:text-[#f3f4f6] hover:bg-[#1a1e26] transition-colors"
            >
              {collapsed ? (
                <ChevronRight className="w-4 h-4" />
              ) : (
                <ChevronLeft className="w-4 h-4" />
              )}
            </button>
          )}
        </div>

        <nav className="p-3 space-y-1.5">
          {visibleNavItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;

            return (
              <button
                key={item.id}
                onClick={() => handleSelectTab(item.id)}
                title={!isMobileDrawer && collapsed ? item.label : undefined}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-[#f97316]/15 text-[#f97316] border border-[#f97316]/30'
                    : 'text-[#9ca3af] hover:text-[#f3f4f6] hover:bg-[#1a1e26] border border-transparent'
                }`}
              >
                <Icon className="w-5 h-5 shrink-0" />
                {(isMobileDrawer || !collapsed) && (
                  <span className="truncate">{item.label}</span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Bottom Plant Status */}
      <div className="p-3 border-t border-[#1f242d]">
        <div className="bg-[#0b0d10] border border-[#1f242d] rounded-lg p-3 flex items-center gap-3">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse shrink-0" />
          {(isMobileDrawer || !collapsed) && (
            <div className="overflow-hidden">
              <p className="text-xs font-medium text-[#f3f4f6] truncate">
                Floor Telemetry Ready
              </p>
              <p className="text-[11px] text-[#9ca3af] truncate">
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
            className="fixed inset-0 bg-black/65"
            onClick={onCloseMobile}
          />
          <div className="relative z-10 h-full">{sidebarContent(true)}</div>
        </div>
      )}
    </>
  );
}