import { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import TopBar from './components/TopBar';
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
  const { isSimulating, setIsSimulating, resetDemoData, alerts, currentUser, logout } =
    useFactory();
  const unacknowledgedCount = alerts.filter((a) => !a.acknowledged).length;

  useEffect(() => {
    if (currentUser?.role === 'worker' && activeTab === 'workforce') {
      setActiveTab('overview');
    }
  }, [currentUser, activeTab]);

  if (!currentUser) {
    return <Login />;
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
          <div className="bg-[#14171d] border border-[#1f242d] rounded-xl p-6 max-w-xl space-y-4">
            <h2 className="text-base font-semibold text-[#f3f4f6]">
              Simulation & Storage Controls
            </h2>
            <p className="text-sm text-[#9ca3af]">
              FactoryPulse persists all simulated telemetry, shift assignments, and incident logs locally in your browser under{' '}
              <code className="text-[#f97316]">factorypulse_v1</code>.
            </p>
            <button
              onClick={resetDemoData}
              className="px-4 py-2 rounded-lg bg-[#f97316] hover:bg-[#ea580c] text-white text-sm font-medium transition-colors"
            >
              Reset Local Factory State
            </button>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-[#0b0d10] text-[#f3f4f6] flex">
      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        isMobileOpen={isMobileMenuOpen}
        onCloseMobile={() => setIsMobileMenuOpen(false)}
        currentUser={currentUser}
      />

      <div className="flex-1 flex flex-col min-w-0">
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
        />

        <main className="flex-1 p-6 overflow-y-auto">{renderPage()}</main>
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

function PlaceholderModule({ title, description }) {
  return (
    <div className="bg-[#14171d] border border-[#1f242d] rounded-xl p-8">
      <span className="inline-block px-2.5 py-1 rounded-md text-xs font-medium bg-[#f97316]/15 text-[#f97316] border border-[#f97316]/30 mb-3">
        Shell Verified
      </span>
      <h2 className="text-lg font-semibold text-[#f3f4f6] mb-2">{title}</h2>
      <p className="text-sm text-[#9ca3af] max-w-2xl">{description}</p>
    </div>
  );
}