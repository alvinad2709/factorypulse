import { Activity, RotateCcw, Bell, Menu, X, LogOut } from 'lucide-react';

const PAGE_TITLES = {
  overview: {
    title: 'Operations Dashboard',
    subtitle: 'Live floor status, OEE metrics, and active alerts',
  },
  workforce: {
    title: 'Workforce Management',
    subtitle: 'Shift schedules, certifications, and machine assignments',
  },
  machines: {
    title: 'Machine Monitoring',
    subtitle: 'Real-time utilization, thermal telemetry, and fault controls',
  },
  production: {
    title: 'Production Management',
    subtitle: 'Active batch orders, line targets, and output tracking',
  },
  maintenance: {
    title: 'Maintenance & Safety',
    subtitle: 'Preventive service schedules and floor safety incident log',
  },
  settings: {
    title: 'Plant Configuration',
    subtitle: 'Simulation parameters and local storage controls',
  },
};

export default function TopBar({
  activeTab,
  isSimulating,
  onToggleSimulate,
  onResetDemo,
  alertCount = 0,
  onOpenAlerts,
  isMobileMenuOpen = false,
  onToggleMobileMenu,
  currentUser,
  onLogout,
}) {
  const current = PAGE_TITLES[activeTab] || PAGE_TITLES.overview;

  return (
    <header className="h-16 bg-[#14171d] border-b border-[#1f242d] px-4 sm:px-6 flex items-center justify-between gap-4 sticky top-0 z-10">
      {/* Left Page Heading + Mobile Menu Toggle */}
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onToggleMobileMenu}
          aria-label={isMobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          className="lg:hidden p-2 rounded-lg bg-[#1a1e26] text-[#9ca3af] hover:text-[#f3f4f6] border border-[#1f242d] transition-colors shrink-0"
        >
          {isMobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
        </button>
        <div className="min-w-0">
          <h1 className="text-base sm:text-lg font-semibold text-[#f3f4f6] leading-tight truncate">
            {current.title}
          </h1>
          <p className="text-xs text-[#9ca3af] hidden sm:block truncate">
            {current.subtitle}
          </p>
        </div>
      </div>

      {/* Right Action Controls */}
      <div className="flex items-center gap-3">
        <button
          onClick={onToggleSimulate}
          className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
            isSimulating
              ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30'
              : 'bg-[#1a1e26] text-[#f3f4f6] border-[#1f242d] hover:border-[#f97316]/50'
          }`}
        >
          <Activity
            className={`w-3.5 h-3.5 ${
              isSimulating ? 'text-emerald-400 animate-pulse' : 'text-[#f97316]'
            }`}
          />
          <span>{isSimulating ? 'Live Pulse: ON' : 'Simulate Live Pulse'}</span>
        </button>

        {currentUser?.role !== 'worker' && (
          <button
            onClick={onResetDemo}
            title="Reset simulated data to defaults"
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-[#1a1e26] text-[#9ca3af] hover:text-[#f3f4f6] border border-[#1f242d] transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span className="hidden md:inline">Reset Demo</span>
          </button>
        )}

        <button
          onClick={onOpenAlerts}
          title="View active alerts"
          className="relative p-2 rounded-lg bg-[#1a1e26] text-[#9ca3af] hover:text-[#f3f4f6] border border-[#1f242d] transition-colors"
        >
          <Bell className="w-4 h-4" />
          {alertCount > 0 && (
            <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#f97316] text-white text-[10px] font-bold flex items-center justify-center">
              {alertCount}
            </span>
          )}
        </button>

        <div className="h-6 w-px bg-[#1f242d] hidden sm:block" />

        <div className="hidden sm:flex items-center gap-2.5 pl-1">
          <span
            className={`px-2.5 py-1 rounded-md text-xs font-semibold border ${
              currentUser?.role === 'worker'
                ? 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20'
                : 'text-[#f97316] bg-[#f97316]/10 border-[#f97316]/30'
            }`}
          >
            {currentUser?.role === 'worker'
              ? `${currentUser.name} • Operator`
              : 'Admin'}
          </span>
          <button
            type="button"
            onClick={onLogout}
            title="Logout / Switch Role"
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-[#1a1e26] text-[#9ca3af] hover:text-[#f3f4f6] border border-[#1f242d] transition-colors"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span className="hidden xl:inline">Logout / Switch Role</span>
          </button>
        </div>
      </div>
    </header>
  );
}