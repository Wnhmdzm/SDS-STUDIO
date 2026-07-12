import React, { useState, useEffect } from 'react';

function Icon({ icon, className }: { icon: string; className?: string }) {
  // @ts-ignore
  return <iconify-icon icon={icon} class={className}></iconify-icon>;
}

interface LoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLoginSuccess: (email: string, isDeveloper?: boolean) => void;
}

export default function LoginModal({ isOpen, onClose, onLoginSuccess }: LoginModalProps) {
  const [activeTab, setActiveTab] = useState<'consumer' | 'developer'>('consumer');
  const [email, setEmail] = useState('wanahmadzaimwr@gmail.com');
  const [password, setPassword] = useState('');
  const [devEmail, setDevEmail] = useState('dev@sds.studio');
  const [devPassword, setDevPassword] = useState('admin');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const handleConsumerSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) {
      setError('Please enter your email.');
      return;
    }
    setError('');
    setLoading(true);

    setTimeout(() => {
      setLoading(false);
      onLoginSuccess(email, false);
      onClose();
    }, 600);
  };

  const handleDeveloperSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (devEmail === 'dev@sds.studio' && devPassword === 'admin') {
      setError('');
      setLoading(true);
      setTimeout(() => {
        setLoading(false);
        onLoginSuccess(devEmail, true);
        onClose();
      }, 600);
    } else {
      setError('Invalid developer credentials. Please use dev@sds.studio and password "admin".');
    }
  };

  const handleGoogleLogin = () => {
    setLoading(true);
    setError('');
    setTimeout(() => {
      setLoading(false);
      onLoginSuccess('wanahmadzaimwr@gmail.com', false);
      onClose();
    }, 800);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto px-4 py-16 flex items-center justify-center">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/85 backdrop-blur-md transition-opacity"
        onClick={onClose}
      />

      {/* Modal Box */}
      <div className="bg-white rounded-[2.5rem] max-w-md w-full overflow-hidden shadow-2xl relative z-10 border border-slate-100 p-8 md:p-10 text-left text-slate-900">
        <button
          onClick={onClose}
          className="absolute top-6 right-6 w-8 h-8 rounded-full bg-slate-50 flex items-center justify-center text-slate-800 hover:bg-orange-500 hover:text-white transition-all cursor-pointer"
          aria-label="Close"
        >
          <span className="text-xl font-bold">×</span>
        </button>

        <div className="text-center mb-6">
          <div className="w-12 h-12 rounded-full bg-orange-50 text-orange-600 flex items-center justify-center mx-auto mb-3">
            <Icon icon="solar:user-bold" className="text-2xl" />
          </div>
          <h2 className="text-2xl font-manrope font-extrabold text-slate-900 leading-tight">
            SDS Studio Access
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Sign in to track orders, manage custom quotes, or enter Developer dashboard.
          </p>
        </div>

        {/* Tab Selection */}
        <div className="flex border-b border-slate-100 mb-6 p-1 bg-slate-50 rounded-2xl">
          <button
            onClick={() => { setActiveTab('consumer'); setError(''); }}
            className={`flex-1 py-2 text-xs font-bold rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
              activeTab === 'consumer'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-400 hover:text-slate-700'
            }`}
          >
            <Icon icon="solar:user-circle-linear" />
            <span>Consumer Portal</span>
          </button>
          <button
            onClick={() => { setActiveTab('developer'); setError(''); }}
            className={`flex-1 py-2 text-xs font-bold rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
              activeTab === 'developer'
                ? 'bg-white text-orange-600 shadow-sm'
                : 'text-slate-400 hover:text-slate-700'
            }`}
          >
            <Icon icon="solar:code-linear" />
            <span>Developer Mode</span>
          </button>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-100 text-red-700 rounded-2xl p-4 mb-6 text-xs flex items-start gap-2.5">
            <span className="text-red-500 mt-0.5">⚠️</span>
            <span>{error}</span>
          </div>
        )}

        {activeTab === 'consumer' ? (
          <div className="space-y-5">
            {/* Google Sign In Option */}
            <button
              onClick={handleGoogleLogin}
              disabled={loading}
              className="w-full bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 py-3.5 px-4 rounded-full text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-2.5 shadow-sm"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24">
                <path
                  fill="#4285F4"
                  d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v3.92h6.61c-.29 1.5-.14 3.01-1.32 4.01v3.3h2.13c1.24-1.14 2.15-2.83 2.15-4.82c0-1.51-.43-3.04-1.32-4.34z"
                />
                <path
                  fill="#34A853"
                  d="M12 24c3.24 0 5.97-1.08 7.96-2.92l-3.3-2.56c-.92.62-2.1 1.01-3.66 1.01c-3.12 0-5.76-2.11-6.71-4.96H1.7v2.57C3.69 20.04 7.54 24 12 24z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.29 14.57c-.24-.72-.38-1.5-.38-2.3c0-.8.14-1.58.38-2.3V7.4H1.7C.86 9.07.38 10.97.38 13c0 2.03.48 3.93 1.32 5.6l3.59-2.03z"
                />
                <path
                  fill="#EA4335"
                  d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.43-3.43C17.96 1.19 15.24 0 12 0C7.54 0 3.69 3.96 1.7 7.92L5.29 10.5c.95-2.85 3.59-4.96 6.71-4.96z"
                />
              </svg>
              <span>Continue with Google</span>
            </button>

            <div className="flex items-center my-4">
              <div className="flex-grow border-t border-slate-100"></div>
              <span className="text-[10px] text-slate-400 font-extrabold uppercase px-3">or email login</span>
              <div className="flex-grow border-t border-slate-100"></div>
            </div>

            <form onSubmit={handleConsumerSubmit} className="space-y-5">
              <div className="space-y-1.5">
                <label className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">
                  Email Address
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-4 flex items-center text-slate-400">
                    <Icon icon="solar:letter-linear" className="text-lg" />
                  </span>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="yourname@domain.com"
                    className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-3.5 pl-12 pr-4 text-xs font-medium text-slate-900 focus:outline-none focus:border-orange-500 focus:bg-white transition-colors"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">
                  Password
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-4 flex items-center text-slate-400">
                    <Icon icon="solar:lock-keyhole-linear" className="text-lg" />
                  </span>
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-3.5 pl-12 pr-4 text-xs font-medium text-slate-900 focus:outline-none focus:border-orange-500 focus:bg-white transition-colors"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-slate-950 hover:bg-orange-500 text-white py-4 rounded-full font-semibold text-xs uppercase tracking-wider transition-colors cursor-pointer flex items-center justify-center gap-2 shadow-sm"
              >
                {loading ? (
                  <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                ) : (
                  <span>Sign In</span>
                )}
              </button>
            </form>
          </div>
        ) : (
          <form onSubmit={handleDeveloperSubmit} className="space-y-5">
            <div className="bg-orange-50/70 border border-orange-100 rounded-2xl p-4 text-xs text-orange-900 leading-relaxed mb-4">
              <span className="font-extrabold block mb-1">💡 Developer Mode Credentials:</span>
              Use Email: <strong className="font-mono text-slate-900">dev@sds.studio</strong><br />
              Use Password: <strong className="font-mono text-slate-900">admin</strong>
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">
                Developer Username / Email
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-4 flex items-center text-slate-400">
                  <Icon icon="solar:code-linear" className="text-lg" />
                </span>
                <input
                  type="text"
                  required
                  value={devEmail}
                  onChange={(e) => setDevEmail(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-3.5 pl-12 pr-4 text-xs font-medium text-slate-900 focus:outline-none focus:border-orange-500 focus:bg-white transition-colors"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">
                Password
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-4 flex items-center text-slate-400">
                  <Icon icon="solar:lock-keyhole-linear" className="text-lg" />
                </span>
                <input
                  type="password"
                  required
                  value={devPassword}
                  onChange={(e) => setDevPassword(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-3.5 pl-12 pr-4 text-xs font-medium text-slate-900 focus:outline-none focus:border-orange-500 focus:bg-white transition-colors"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-orange-500 hover:bg-orange-600 text-white py-4 rounded-full font-semibold text-xs uppercase tracking-wider transition-colors cursor-pointer flex items-center justify-center gap-2 shadow-sm"
            >
              {loading ? (
                <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
              ) : (
                <span>Launch Developer Console</span>
              )}
            </button>
          </form>
        )}

        <div className="border-t border-slate-100 mt-6 pt-5 text-center">
          <p className="text-xs text-slate-400">
            Securely encrypted portal. Designed for @sds.studioo
          </p>
        </div>
      </div>
    </div>
  );
}
