import { useState, useRef, useEffect } from 'react';
import {
  Activity,
  RotateCcw,
  Bell,
  Menu,
  X,
  LogOut,
  Sun,
  Moon,
  Check,
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react';
import { useFactory } from '../context/FactoryContext';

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
  theme = 'dark',
  onToggleTheme,
}) {
  const current = PAGE_TITLES[activeTab] || PAGE_TITLES.overview;
  const { alerts, acknowledgeAlert } = useFactory();
  const [isAlertsOpen, setIsAlertsOpen] = useState(false);
  const alertsRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (alertsRef.current && !alertsRef.current.contains(e.target)) {
        setIsAlertsOpen(false);
      }
    };
    if (isAlertsOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isAlertsOpen]);

  const sortedAlerts = [...alerts].sort((a, b) => Number(a.acknowledged) - Number(b.acknowledged));

  const handleAcknowledgeAll = () => {
    alerts.forEach((a) => {
      if (!a.acknowledged) acknowledgeAlert(a.id);
    });
  };

  return (
    <header className="h-16 bg-[#0b0e14]/80 backdrop-blur-xl border-b border-white/[0.06] px-4 sm:px-6 flex items-center justify-between gap-4 sticky top-0 z-20">
      {/* Left Page Heading + Mobile Menu Toggle */}
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onToggleMobileMenu}
          aria-label={isMobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          className="lg:hidden p-2 rounded-xl bg-white/[0.04] text-slate-400 hover:text-white border border-white/[0.08] transition-colors shrink-0"
        >
          {isMobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
        </button>
        <div className="min-w-0">
          <h1 className="text-base sm:text-lg font-bold tracking-tight text-white leading-tight truncate">
            {current.title}
          </h1>
          <p className="text-xs text-slate-400 hidden sm:block truncate">
            {current.subtitle}
          </p>
        </div>
      </div>

      {/* Right Action Controls */}
      <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
        <button
          onClick={onToggleSimulate}
          className={`flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all duration-200 ${
            isSimulating
              ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30 shadow-[0_0_16px_rgba(16,185,129,0.2)]'
              : 'bg-white/[0.04] text-slate-200 border-white/[0.08] hover:border-orange-500/40 hover:bg-white/[0.07]'
          }`}
        >
          <Activity
            className={`w-3.5 h-3.5 ${
              isSimulating ? 'text-emerald-400 animate-pulse' : 'text-orange-400'
            }`}
          />
          <span className="hidden xs:inline sm:hidden">{isSimulating ? 'Live' : 'Pulse'}</span>
          <span className="hidden sm:inline">{isSimulating ? 'Live Pulse: ON' : 'Simulate Live Pulse'}</span>
        </button>

        {currentUser?.role !== 'worker' && (
          <button
            onClick={onResetDemo}
            title="Reset simulated data to defaults"
            className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl text-xs font-medium bg-white/[0.04] text-slate-300 hover:text-white hover:bg-white/[0.08] border border-white/[0.08] transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span className="hidden md:inline">Reset Demo</span>
          </button>
        )}

        <button
          onClick={onToggleTheme}
          title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          aria-label="Toggle color theme"
          className="p-2 rounded-xl bg-white/[0.04] text-slate-300 hover:text-white hover:bg-white/[0.08] border border-white/[0.08] transition-colors"
        >
          {theme === 'dark' ? (
            <Sun className="w-4 h-4 text-amber-400" />
          ) : (
            <Moon className="w-4 h-4 text-slate-700" />
          )}
        </button>

        {/* Notifications Bell + Popover */}
        <div className="relative" ref={alertsRef}>
          <button
            type="button"
            onClick={() => setIsAlertsOpen((prev) => !prev)}
            title="View active alerts"
            aria-label="Toggle notifications"
            className={`relative p-2 rounded-xl border transition-colors ${
              isAlertsOpen
                ? 'bg-orange-500/15 text-orange-400 border-orange-500/40'
                : 'bg-white/[0.04] text-slate-300 hover:text-white hover:bg-white/[0.08] border-white/[0.08]'
            }`}
          >
            <Bell className="w-4 h-4" />
            {alertCount > 0 && (
              <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-orange-500 text-white text-[10px] font-mono font-bold flex items-center justify-center shadow-[0_0_10px_rgba(249,115,22,0.6)]">
                {alertCount}
              </span>
            )}
          </button>

          {isAlertsOpen && (
            <div className="absolute right-0 mt-2.5 w-[calc(100vw-2rem)] sm:w-96 surface-card rounded-2xl shadow-2xl border border-white/[0.1] overflow-hidden z-50">
              <div className="px-4 py-3 border-b border-white/[0.07] flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-bold text-white">Floor Notifications</span>
                  {alertCount > 0 && (
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-semibold bg-orange-500/15 text-orange-400 border border-orange-500/30">
                      {alertCount} new
                    </span>
                  )}
                </div>
                {alertCount > 0 && (
                  <button
                    type="button"
                    onClick={handleAcknowledgeAll}
                    className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-400 hover:text-emerald-300 transition-colors"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Acknowledge All
                  </button>
                )}
              </div>

              <div className="max-h-80 overflow-y-auto divide-y divide-white/[0.06]">
                {sortedAlerts.length === 0 ? (
                  <div className="p-6 text-center text-xs text-slate-400">
                    No active floor alerts. All systems nominal.
                  </div>
                ) : (
                  sortedAlerts.map((alert) => (
                    <div
                      key={alert.id}
                      className={`p-3.5 flex items-start justify-between gap-3 transition-colors ${
                        alert.acknowledged ? 'opacity-55' : 'bg-white/[0.02]'
                      }`}
                    >
                      <div className="flex items-start gap-2.5 min-w-0">
                        <AlertTriangle
                          className={`w-4 h-4 shrink-0 mt-0.5 ${
                            alert.severity === 'Critical'
                              ? 'text-rose-400'
                              : alert.severity === 'Medium'
                                ? 'text-amber-400'
                                : 'text-slate-400'
                          }`}
                        />
                        <div className="min-w-0 space-y-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-xs font-semibold text-white truncate">
                              {alert.title}
                            </span>
                            <span className="text-[10px] font-mono text-slate-400">
                              {alert.timestamp}
                            </span>
                          </div>
                          <p className="text-xs text-slate-400 leading-relaxed">
                            {alert.message}
                          </p>
                        </div>
                      </div>

                      {!alert.acknowledged && (
                        <button
                          type="button"
                          onClick={() => acknowledgeAlert(alert.id)}
                          title="Acknowledge alert"
                          className="p-1.5 rounded-lg bg-white/[0.05] hover:bg-emerald-500/20 text-slate-300 hover:text-emerald-300 border border-white/[0.08] transition-colors shrink-0"
                        >
                          <Check className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  ))
                )}
              </div>

              {activeTab !== 'overview' && onOpenAlerts && (
                <div className="p-2.5 border-t border-white/[0.07] bg-white/[0.02]">
                  <button
                    type="button"
                    onClick={() => {
                      onOpenAlerts();
                      setIsAlertsOpen(false);
                    }}
                    className="w-full py-1.5 rounded-xl text-xs font-semibold text-orange-400 hover:bg-orange-500/10 transition-colors"
                  >
                    Open Operations Dashboard
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        <div className="h-6 w-px bg-white/[0.08] hidden sm:block" />

        <div className="flex items-center gap-2 pl-0.5">
          <span
            className={`hidden sm:inline-flex px-2.5 py-1 rounded-lg text-xs font-semibold border ${
              currentUser?.role === 'worker'
                ? 'text-emerald-300 bg-emerald-500/10 border-emerald-500/25'
                : 'text-orange-300 bg-orange-500/10 border-orange-500/25'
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
            aria-label="Logout / Switch Role"
            className="inline-flex items-center gap-1.5 p-2 sm:px-2.5 sm:py-1.5 rounded-xl text-xs font-medium bg-white/[0.04] text-slate-300 hover:text-white hover:bg-white/[0.08] border border-white/[0.08] transition-colors"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span className="hidden xl:inline">Switch Role</span>
          </button>
        </div>
      </div>
    </header>
  );
}
