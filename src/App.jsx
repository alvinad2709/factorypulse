import { useState, useEffect, useCallback } from 'react';
import Sidebar from './components/Sidebar';
import TopBar from './components/TopBar';
import MystiqueTransition from './components/MystiqueTransition';
import { FactoryProvider, useFactory } from './context/FactoryContext';
import Overview from './pages/Overview';
import Workforce from './pages/Workforce';
import Machines from './pages/Machines';
import Production from './pages/Production';
import MaintenanceSafety from './pages/MaintenanceSafety';
import Login from './pages/Login';

function AppShell() {
  const [activeTab, setActiveTab] = useState('overview');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [theme, setTheme] = useState(() => localStorage.getItem('factorypulse_theme') || 'dark');
  const [transitionState, setTransitionState] = useState({ active: false, targetTheme: 'light' });
  const { isSimulating, setIsSimulating, resetDemoData, alerts, currentUser, logout } =
    useFactory();
  const unacknowledgedCount = alerts.filter((a) => !a.acknowledged).length;

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'light') {
      root.classList.add('light');
      root.classList.remove('dark');
    } else {
      root.classList.add('dark');
      root.classList.remove('light');
    }
    localStorage.setItem('factorypulse_theme', theme);
  }, [theme]);

  const handleToggleTheme = useCallback(() => {
    if (transitionState.active) return;
    const nextTheme = theme === 'dark' ? 'light' : 'dark';
    setTransitionState({ active: true, targetTheme: nextTheme });

    // Flip the actual theme halfway through the scale-flip wave
    setTimeout(() => {
      setTheme(nextTheme);
    }, 340);

    // Unmount overlay after wave completes
    setTimeout(() => {
      setTransitionState((prev) => ({ ...prev, active: false }));
    }, 800);
  }, [theme, transitionState.active]);

  useEffect(() => {
    if (currentUser?.role === 'worker' && activeTab === 'workforce') {
      setActiveTab('overview');
    }
  }, [currentUser, activeTab]);

  if (!currentUser) {
    return (
      <>
        <MystiqueTransition active={transitionState.active} targetTheme={transitionState.targetTheme} />
        <Login theme={theme} onToggleTheme={handleToggleTheme} />
      </>
    );
  }

  const renderPage = () => {
    switch (activeTab) {
      case 'overview':
        return <Overview />;
      case 'workforce':
        return <Workforce />;
      case 'machines':
        return <Machines />;
      case 'production':
        return <Production />;
      case 'maintenance':
        return <MaintenanceSafety />;
      case 'settings':
        return (
          <div className="surface-card rounded-2xl p-6 max-w-xl space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-white">
                Simulation & Storage Controls
              </h2>
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-mono bg-orange-500/10 text-orange-400 border border-orange-500/20">
                LocalStorage
              </span>
            </div>
            <p className="text-sm text-slate-400 leading-relaxed">
              FactoryPulse persists all simulated telemetry, shift assignments, and incident logs locally in your browser under{' '}
              <code className="px-1.5 py-0.5 rounded bg-white/[0.06] text-orange-400 font-mono text-xs">
                factorypulse_v1
              </code>
              .
            </p>
            <div className="pt-2">
              <button
                onClick={resetDemoData}
                className="accent-btn px-4 py-2.5 rounded-xl bg-[#f97316] hover:bg-[#ea580c] text-white text-sm font-semibold transition-colors"
              >
                Reset Local Factory State
              </button>
            </div>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-[#0c0d0f] text-[#f4f3ef] flex relative">
      <MystiqueTransition active={transitionState.active} targetTheme={transitionState.targetTheme} />

      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        isMobileOpen={isMobileMenuOpen}
        onCloseMobile={() => setIsMobileMenuOpen(false)}
        currentUser={currentUser}
      />

      <div className="flex-1 flex flex-col min-w-0 relative z-10">
        <TopBar
          activeTab={activeTab}
          isSimulating={isSimulating}
          onToggleSimulate={() => setIsSimulating((prev) => !prev)}
          onResetDemo={resetDemoData}
          alertCount={unacknowledgedCount}
          onOpenAlerts={() => setActiveTab('overview')}
          isMobileMenuOpen={isMobileMenuOpen}
          onToggleMobileMenu={() => setIsMobileMenuOpen((prev) => !prev)}
          currentUser={currentUser}
          onLogout={logout}
          theme={theme}
          onToggleTheme={handleToggleTheme}
        />

        <main className="flex-1 p-6 sm:p-10 overflow-y-auto">
          <div className="max-w-7xl mx-auto w-full">{renderPage()}</div>
        </main>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <FactoryProvider>
      <AppShell />
    </FactoryProvider>
  );
}
