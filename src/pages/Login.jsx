import { useState } from 'react';
import { Factory, ShieldCheck, HardHat, Lock, AlertCircle, ArrowRight, Sun, Moon } from 'lucide-react';
import { useFactory } from '../context/FactoryContext';

export default function Login({ theme = 'dark', onToggleTheme }) {
  const { workers, loginAsAdmin, loginAsWorker } = useFactory();

  const [activeRole, setActiveRole] = useState('admin');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [securityKey, setSecurityKey] = useState('');
  const [selectedWorkerId, setSelectedWorkerId] = useState(workers[0]?.id || '');
  const [error, setError] = useState('');

  const handleRoleSwitch = (role) => {
    setActiveRole(role);
    setError('');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');

    if (!username.trim() || !password.trim()) {
      setError('Please enter both username and password.');
      return;
    }

    if (activeRole === 'admin') {
      if (securityKey !== '1234567890') {
        setError('Invalid Admin Security Key. Access denied.');
        return;
      }
      loginAsAdmin(username);
      return;
    }

    if (!selectedWorkerId) {
      setError('Please select an operator profile.');
      return;
    }
    loginAsWorker(selectedWorkerId);
  };

  return (
    <div className="min-h-screen bg-[#0c0d0f] text-[#f4f3ef] flex flex-col justify-between px-6 py-8 sm:px-12 lg:px-20">
      {/* Top Editorial Bar */}
      <header className="max-w-7xl w-full mx-auto flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-[#f97316] flex items-center justify-center accent-btn">
            <Factory className="w-5 h-5 text-white" />
          </div>
          <span className="font-semibold text-base tracking-tight text-white">
            Factory<span className="text-[#f97316]">Pulse</span>
          </span>
        </div>

        {onToggleTheme && (
          <button
            type="button"
            onClick={onToggleTheme}
            title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            aria-label="Toggle color theme"
            className="inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-white/[0.04] text-slate-300 hover:text-white hover:bg-white/[0.08] border border-white/[0.08] text-xs font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-[#f97316]/50"
          >
            {theme === 'dark' ? (
              <>
                <Sun className="w-4 h-4 text-[#f97316]" />
                <span className="hidden sm:inline">Light Paper</span>
              </>
            ) : (
              <>
                <Moon className="w-4 h-4" />
                <span className="hidden sm:inline">Dark Ink</span>
              </>
            )}
          </button>
        )}
      </header>

      {/* Asymmetric Split Hero */}
      <main className="max-w-7xl w-full mx-auto my-auto py-12 lg:py-16 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
        {/* Left: Editorial Hero (7 cols) */}
        <section className="lg:col-span-7 space-y-8">
          <div className="inline-flex items-center gap-2.5 px-3 py-1 rounded-full border border-white/[0.12] text-xs font-mono uppercase tracking-widest text-slate-400 transition-colors duration-300">
            <span
              className={`w-1.5 h-1.5 rounded-full transition-colors duration-300 ${
                activeRole === 'admin' ? 'bg-[#f97316]' : 'bg-emerald-500'
              }`}
            />
            <span>
              Unit 04 • {activeRole === 'admin' ? 'Command Center Clearance' : 'Operator Floor Terminal'}
            </span>
          </div>

          <h1 className="font-editorial text-5xl sm:text-6xl lg:text-7xl leading-[0.98] text-white">
            Clarity on the{' '}
            <span className="italic text-[#f97316]">factory floor,</span>
            <br />
            in real time.
          </h1>

          <p className="text-base sm:text-lg text-slate-400 leading-relaxed max-w-xl">
            FactoryPulse unifies machine telemetry, shift workforce assignments, batch production targets, and preventive safety logs into one disciplined operational command center.
          </p>

          {/* Editorial Spec Strip */}
          <div className="pt-6 border-t border-white/[0.08] grid grid-cols-3 gap-6 max-w-lg">
            <div>
              <p className="font-editorial text-3xl text-white tabular-nums">6</p>
              <p className="text-xs text-slate-400 mt-1 leading-snug">Monitored CNC &amp; Assembly Lines</p>
            </div>
            <div>
              <p className="font-editorial text-3xl text-white tabular-nums">8</p>
              <p className="text-xs text-slate-400 mt-1 leading-snug">Certified Shift Operators</p>
            </div>
            <div>
              <p className="font-editorial text-3xl text-[#f97316] tabular-nums">24/7</p>
              <p className="text-xs text-slate-400 mt-1 leading-snug">Thermal &amp; Fault Telemetry</p>
            </div>
          </div>
        </section>

        {/* Right: Access Card (5 cols) */}
        <section className="lg:col-span-5">
          <div className="surface-card rounded-2xl p-7 sm:p-9 space-y-6">
            <div className="space-y-1">
              <h2 className="font-editorial text-3xl text-white">Station Access</h2>
              <p className="text-sm text-slate-400 leading-relaxed">
                Select your operational role to enter the command center.
              </p>
            </div>

            {/* Sliding Role Switcher */}
            <div className="relative bg-[#0c0d0f] p-1 rounded-xl border border-white/[0.08] grid grid-cols-2">
              <div
                aria-hidden="true"
                className={`absolute top-1 bottom-1 left-1 w-[calc(50%-4px)] rounded-lg transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                  activeRole === 'admin'
                    ? 'translate-x-0 bg-[#f97316]'
                    : 'translate-x-full bg-emerald-600'
                }`}
              />
              <button
                type="button"
                onClick={() => handleRoleSwitch('admin')}
                className={`relative z-10 flex items-center justify-center gap-2 py-2.5 px-3 rounded-lg text-xs font-semibold transition-colors duration-200 focus:outline-none ${
                  activeRole === 'admin'
                    ? 'text-white accent-btn'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <ShieldCheck className="w-4 h-4" />
                <span>Admin</span>
              </button>
              <button
                type="button"
                onClick={() => handleRoleSwitch('worker')}
                className={`relative z-10 flex items-center justify-center gap-2 py-2.5 px-3 rounded-lg text-xs font-semibold transition-colors duration-200 focus:outline-none ${
                  activeRole === 'worker'
                    ? 'text-white accent-btn'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <HardHat className="w-4 h-4" />
                <span>Operator</span>
              </button>
            </div>

            {error && (
              <div className="flex items-start gap-2.5 px-3.5 py-2.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs font-medium">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  Username
                </label>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder={
                    activeRole === 'admin' ? 'Enter admin username' : 'Enter operator username'
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#0c0d0f] border border-white/[0.1] text-sm text-white placeholder-slate-500 transition-colors focus:outline-none focus:border-[#f97316]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  Password
                </label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter password"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#0c0d0f] border border-white/[0.1] text-sm text-white placeholder-slate-500 transition-colors focus:outline-none focus:border-[#f97316]"
                />
              </div>

              {/* Smooth Role-Specific Field Crossfade/Slide */}
              <div className="relative overflow-hidden">
                <div
                  className={`transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                    activeRole === 'admin'
                      ? 'opacity-100 translate-x-0 relative'
                      : 'opacity-0 -translate-x-4 pointer-events-none absolute inset-0'
                  }`}
                >
                  <label className="flex items-center gap-1.5 text-xs font-medium text-slate-300 mb-1.5">
                    <Lock className="w-3.5 h-3.5 text-[#f97316]" />
                    Admin Security Key
                  </label>
                  <input
                    type="password"
                    value={securityKey}
                    onChange={(e) => setSecurityKey(e.target.value)}
                    placeholder="Enter security key"
                    tabIndex={activeRole === 'admin' ? 0 : -1}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#0c0d0f] border border-white/[0.1] text-sm text-white placeholder-slate-500 font-mono transition-colors focus:outline-none focus:border-[#f97316]"
                  />
                  <p className="text-[11px] text-slate-400 mt-1.5">
                    Restricted to authorized plant administrators.
                  </p>
                </div>

                <div
                  className={`transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                    activeRole === 'worker'
                      ? 'opacity-100 translate-x-0 relative'
                      : 'opacity-0 translate-x-4 pointer-events-none absolute inset-0'
                  }`}
                >
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">
                    Operator Profile
                  </label>
                  <select
                    value={selectedWorkerId}
                    onChange={(e) => setSelectedWorkerId(e.target.value)}
                    tabIndex={activeRole === 'worker' ? 0 : -1}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#0c0d0f] border border-white/[0.1] text-xs text-white transition-colors focus:outline-none focus:border-emerald-500"
                  >
                    {workers.map((w) => (
                      <option key={w.id} value={w.id} className="bg-[#141619]">
                        {w.name} ({w.id}) — {w.role}
                      </option>
                    ))}
                  </select>
                  <p className="text-[11px] text-slate-400 mt-1.5">
                    Direct floor terminal access for assigned shift operators.
                  </p>
                </div>
              </div>

              <button
                type="submit"
                className={`accent-btn w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-white text-sm font-semibold transition-all duration-300 focus:outline-none focus:ring-2 mt-2 ${
                  activeRole === 'admin'
                    ? 'bg-[#f97316] hover:bg-[#ea580c] focus:ring-[#f97316]/50'
                    : 'bg-emerald-600 hover:bg-emerald-500 focus:ring-emerald-500/50'
                }`}
              >
                <span>
                  {activeRole === 'admin'
                    ? 'Enter Command Center'
                    : 'Enter Operator Station'}
                </span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          </div>
        </section>
      </main>

      {/* Subtle Editorial Footer */}
      <footer className="max-w-7xl w-full mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500 border-t border-white/[0.06] pt-6">
        <span>FactoryPulse Plant OS v1.0</span>
        <span className="font-mono">Local Telemetry • WCAG AA Editorial System</span>
      </footer>
    </div>
  );
}
