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
    <div className="min-h-screen bg-[#07090d] bg-industrial-grid text-slate-100 flex flex-col items-center justify-center p-6 relative overflow-hidden">
      {onToggleTheme && (
        <button
          type="button"
          onClick={onToggleTheme}
          title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          aria-label="Toggle color theme"
          className="fixed top-5 right-5 z-20 p-2.5 rounded-xl bg-white/[0.04] text-slate-300 hover:text-white hover:bg-white/[0.08] border border-white/[0.08] transition-colors backdrop-blur-md"
        >
          {theme === 'dark' ? (
            <Sun className="w-4 h-4 text-amber-400" />
          ) : (
            <Moon className="w-4 h-4 text-slate-700" />
          )}
        </button>
      )}
      {/* Ambient background glows */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div
          className={`absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[520px] h-[520px] rounded-full blur-[140px] transition-colors duration-500 ${
            activeRole === 'admin' ? 'bg-orange-500/10' : 'bg-emerald-500/10'
          }`}
        />
      </div>

      <div className="w-full max-w-md space-y-6 relative z-10">
        {/* Brand Header */}
        <div className="text-center space-y-3">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-br from-orange-500 to-amber-600 shadow-[0_0_30px_rgba(249,115,22,0.35)] ring-1 ring-white/20">
            <Factory className="w-7 h-7 text-white" />
          </div>
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight text-white">
              Factory<span className="text-orange-400">Pulse</span>
            </h1>
            <p className="text-sm text-slate-400 mt-1">
              Industrial Operations & Workforce Command
            </p>
          </div>
        </div>

        {/* Single Centered Card */}
        <div className="w-full surface-card rounded-2xl p-6 sm:p-8 space-y-6">
          {/* Role Switcher Toggle */}
          <div className="bg-[#07090d]/80 p-1 rounded-xl border border-white/[0.06] grid grid-cols-2 gap-1">
            <button
              type="button"
              onClick={() => handleRoleSwitch('admin')}
              className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-lg text-xs font-semibold transition-all duration-200 ${
                activeRole === 'admin'
                  ? 'bg-gradient-to-r from-orange-500 to-amber-600 text-white shadow-[0_0_16px_rgba(249,115,22,0.3)]'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <ShieldCheck className="w-4 h-4" />
              Admin
            </button>
            <button
              type="button"
              onClick={() => handleRoleSwitch('worker')}
              className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-lg text-xs font-semibold transition-all duration-200 ${
                activeRole === 'worker'
                  ? 'bg-gradient-to-r from-emerald-500 to-teal-600 text-white shadow-[0_0_16px_rgba(16,185,129,0.3)]'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <HardHat className="w-4 h-4" />
              Worker
            </button>
          </div>

          {error && (
            <div className="flex items-start gap-2.5 px-3.5 py-2.5 rounded-xl bg-rose-500/15 border border-rose-500/40 text-rose-200 text-xs font-medium">
              <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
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
                  activeRole === 'admin' ? 'Enter admin username' : 'Enter worker username'
                }
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#07090d]/70 border border-white/[0.08] text-sm text-white placeholder-slate-500 focus:outline-none focus:border-orange-500/60 focus:ring-1 focus:ring-orange-500/30 transition-all"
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
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#07090d]/70 border border-white/[0.08] text-sm text-white placeholder-slate-500 focus:outline-none focus:border-orange-500/60 focus:ring-1 focus:ring-orange-500/30 transition-all"
              />
            </div>

            {activeRole === 'admin' ? (
              <div>
                <label className="flex items-center gap-1.5 text-xs font-medium text-slate-300 mb-1.5">
                  <Lock className="w-3.5 h-3.5 text-orange-400" />
                  Admin Security Key
                </label>
                <input
                  type="password"
                  value={securityKey}
                  onChange={(e) => setSecurityKey(e.target.value)}
                  placeholder="Enter admin security key"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#07090d]/70 border border-white/[0.08] text-sm text-white placeholder-slate-500 focus:outline-none focus:border-orange-500/60 focus:ring-1 focus:ring-orange-500/30 transition-all font-mono"
                />
                <p className="text-[11px] text-slate-500 mt-1.5">
                  Restricted to authorized plant administrators
                </p>
              </div>
            ) : (
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  Select Operator Profile / Role
                </label>
                <select
                  value={selectedWorkerId}
                  onChange={(e) => setSelectedWorkerId(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#07090d]/70 border border-white/[0.08] text-xs text-white focus:outline-none focus:border-emerald-500/60 focus:ring-1 focus:ring-emerald-500/30 transition-all"
                >
                  {workers.map((w) => (
                    <option key={w.id} value={w.id} className="bg-[#0e1218]">
                      {w.name} ({w.id}) — {w.role}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <button
              type="submit"
              className={`w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-white text-sm font-semibold transition-all duration-200 mt-2 ${
                activeRole === 'admin'
                  ? 'bg-gradient-to-r from-orange-500 to-amber-600 hover:from-orange-400 hover:to-amber-500 shadow-[0_0_24px_rgba(249,115,22,0.3)]'
                  : 'bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 shadow-[0_0_24px_rgba(16,185,129,0.3)]'
              }`}
            >
              <span>
                {activeRole === 'admin'
                  ? 'Enter Admin Command Center'
                  : 'Enter Operator Station'}
              </span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
