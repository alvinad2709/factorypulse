import { useState } from 'react';
import { Factory, ShieldCheck, HardHat, Lock, AlertCircle, ArrowRight } from 'lucide-react';
import { useFactory } from '../context/FactoryContext';

export default function Login() {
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
    <div className="min-h-screen bg-[#0b0d10] text-[#f3f4f6] flex flex-col items-center justify-center p-6">
      <div className="w-full max-w-md space-y-6">
        {/* Brand Header */}
        <div className="text-center space-y-3">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-[#f97316] shadow-lg shadow-[#f97316]/20">
            <Factory className="w-7 h-7 text-white" />
          </div>
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-[#f3f4f6]">
              Factory<span className="text-[#f97316]">Pulse</span>
            </h1>
            <p className="text-sm text-[#9ca3af] mt-1">
              Industrial Operations & Workforce Command
            </p>
          </div>
        </div>

        {/* Single Centered Card */}
        <div className="max-w-md w-full bg-[#14171d] border border-[#1f242d] rounded-2xl p-6 sm:p-8 shadow-2xl space-y-6">
          {/* Role Switcher Toggle */}
          <div className="bg-[#0b0d10] p-1 rounded-xl border border-[#1f242d] grid grid-cols-2 gap-1">
            <button
              type="button"
              onClick={() => handleRoleSwitch('admin')}
              className={`flex items-center justify-center gap-2 py-2 px-3 rounded-lg text-xs font-semibold transition-colors ${
                activeRole === 'admin'
                  ? 'bg-[#f97316] text-white'
                  : 'text-[#9ca3af] hover:text-[#f3f4f6]'
              }`}
            >
              <ShieldCheck className="w-4 h-4" />
              Admin
            </button>
            <button
              type="button"
              onClick={() => handleRoleSwitch('worker')}
              className={`flex items-center justify-center gap-2 py-2 px-3 rounded-lg text-xs font-semibold transition-colors ${
                activeRole === 'worker'
                  ? 'bg-[#10b981] text-white'
                  : 'text-[#9ca3af] hover:text-[#f3f4f6]'
              }`}
            >
              <HardHat className="w-4 h-4" />
              Worker
            </button>
          </div>

          {error && (
            <div className="flex items-start gap-2.5 px-3.5 py-2.5 rounded-lg bg-red-600/20 border border-red-500/60 text-red-200 text-xs font-medium">
              <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-[#9ca3af] mb-1.5">
                Username
              </label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder={
                  activeRole === 'admin' ? 'Enter admin username' : 'Enter worker username'
                }
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#1a1e26] border border-[#1f242d] text-sm text-[#f3f4f6] placeholder-[#9ca3af] focus:outline-none focus:border-[#f97316]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#9ca3af] mb-1.5">
                Password
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#1a1e26] border border-[#1f242d] text-sm text-[#f3f4f6] placeholder-[#9ca3af] focus:outline-none focus:border-[#f97316]"
              />
            </div>

            {activeRole === 'admin' ? (
              <div>
                <label className="flex items-center gap-1.5 text-xs font-medium text-[#9ca3af] mb-1.5">
                  <Lock className="w-3.5 h-3.5 text-[#f97316]" />
                  Admin Security Key
                </label>
                <input
                  type="password"
                  value={securityKey}
                  onChange={(e) => setSecurityKey(e.target.value)}
                  placeholder="Enter admin security key"
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#1a1e26] border border-[#1f242d] text-sm text-[#f3f4f6] placeholder-[#9ca3af] focus:outline-none focus:border-[#f97316]"
                />
                <p className="text-[11px] text-[#9ca3af] mt-1.5">
                  Restricted to authorized plant administrators
                </p>
              </div>
            ) : (
              <div>
                <label className="block text-xs font-medium text-[#9ca3af] mb-1.5">
                  Select Operator Profile / Role
                </label>
                <select
                  value={selectedWorkerId}
                  onChange={(e) => setSelectedWorkerId(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#1a1e26] border border-[#1f242d] text-xs text-[#f3f4f6] focus:outline-none focus:border-[#10b981]"
                >
                  {workers.map((w) => (
                    <option key={w.id} value={w.id}>
                      {w.name} ({w.id}) — {w.role}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <button
              type="submit"
              className={`w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-white text-sm font-semibold transition-colors mt-2 ${
                activeRole === 'admin'
                  ? 'bg-[#f97316] hover:bg-[#ea580c]'
                  : 'bg-[#10b981] hover:bg-emerald-500'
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
