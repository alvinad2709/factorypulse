import { useState } from 'react';
import Sidebar from './components/Sidebar';
import TopBar from './components/TopBar';

export default function App() {
  const [activeTab, setActiveTab] = useState('overview');
  const [isSimulating, setIsSimulating] = useState(false);

  const handleResetDemo = () => {
    localStorage.removeItem('factorypulse_v1');
    setIsSimulating(false);
  };

  const renderPage = () => {
    switch (activeTab) {
      case 'overview':
        return (
          <PlaceholderModule
            title="Operations Dashboard (Phase 3)"
            description="Ready for FactoryContext KPI cards, 6 live floor-question tiles, Recharts production/status charts, and live alert feed."
          />
        );
      case 'workforce':
        return (
          <PlaceholderModule
            title="Workforce Management (Phase 4)"
            description="Ready for shift roster filters, certification tags, Add Operator modal, and qualified machine assignments."
          />
        );
      case 'machines':
        return (
          <PlaceholderModule
            title="Machine Monitoring (Phase 5)"
            description="Ready for fleet telemetry cards, Operating / Idle / Fault quick toggles, and Recharts thermal drawer."
          />
        );
      case 'production':
        return (
          <PlaceholderModule
            title="Production Management (Phase 6)"
            description="Ready for batch order tracking, target vs. completed progress bars, and output logging."
          />
        );
      case 'maintenance':
        return (
          <PlaceholderModule
            title="Maintenance & Safety (Phase 7)"
            description="Ready for preventive maintenance task schedules and critical safety incident reporting."
          />
        );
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
              onClick={handleResetDemo}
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
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />

      <div className="flex-1 flex flex-col min-w-0">
        <TopBar
          activeTab={activeTab}
          isSimulating={isSimulating}
          onToggleSimulate={() => setIsSimulating((prev) => !prev)}
          onResetDemo={handleResetDemo}
          alertCount={3}
          onOpenAlerts={() => setActiveTab('overview')}
        />

        <main className="flex-1 p-6 overflow-y-auto">{renderPage()}</main>
      </div>
    </div>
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