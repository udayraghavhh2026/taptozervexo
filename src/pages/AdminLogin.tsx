import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { cardRepo } from '../data/CardRepository';
import { Lock, Mail, ArrowRight, Sparkles } from 'lucide-react';

export default function AdminLogin() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const settings = cardRepo.getSettings();

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    setTimeout(() => {
      const success = cardRepo.adminLogin(email, password);
      setLoading(false);
      if (success) {
        navigate('/admin');
      } else {
        setError('Invalid email or password. Please try again.');
      }
    }, 400);
  };

  return (
    <div className="min-h-screen bg-[#05070A] text-white flex items-center justify-center p-4 relative overflow-hidden">
      {/* Background glow effects */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-[#14D8C8]/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-10 right-10 w-80 h-80 bg-[#0B1F3A]/40 rounded-full blur-3xl pointer-events-none" />

      <div className="w-full max-w-md bg-[#0B1F3A]/60 backdrop-blur-2xl border border-white/10 rounded-3xl p-8 shadow-2xl relative z-10">
        <div className="text-center mb-8">
          <div className="w-20 h-20 rounded-2xl bg-black border border-white/10 overflow-hidden flex items-center justify-center shadow-xl shadow-[#14D8C8]/20 mx-auto mb-4">
            {settings.brandLogo ? (
              <img src={settings.brandLogo} alt="" className="w-full h-full object-cover" />
            ) : (
              <span className="font-black text-3xl text-[#14D8C8]">Z</span>
            )}
          </div>
          <h1 className="text-2xl font-black tracking-tight bg-gradient-to-r from-white via-slate-200 to-[#14D8C8] bg-clip-text text-transparent">
            {settings.appName}
          </h1>
          <p className="text-xs text-[#14D8C8] mt-1 flex items-center justify-center gap-1 font-medium">
            <Sparkles className="w-3.5 h-3.5" /> Created by UDAY & HRUDAY
          </p>
        </div>

        {error && (
          <div className="mb-6 p-4 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-sm flex items-center gap-3">
            <span className="w-2 h-2 rounded-full bg-rose-400 animate-pulse" />
            {error}
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-5">
          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
              Admin Email
            </label>
            <div className="relative">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full pl-12 pr-4 py-3 bg-black/40 border border-white/10 rounded-2xl text-white placeholder-slate-500 focus:outline-none focus:border-[#14D8C8] focus:ring-2 focus:ring-[#14D8C8]/20 transition-all text-sm"
                placeholder="admin@taptozervexo.com"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
              Password
            </label>
            <div className="relative">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full pl-12 pr-4 py-3 bg-black/40 border border-white/10 rounded-2xl text-white placeholder-slate-500 focus:outline-none focus:border-[#14D8C8] focus:ring-2 focus:ring-[#14D8C8]/20 transition-all text-sm"
                placeholder="Enter password"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 px-6 rounded-2xl bg-[#14D8C8] text-black font-bold hover:bg-[#14D8C8]/90 shadow-lg shadow-[#14D8C8]/25 transition-all flex items-center justify-center gap-2 group text-sm cursor-pointer disabled:opacity-50"
          >
            {loading ? (
              <div className="w-5 h-5 border-2 border-black border-t-transparent rounded-full animate-spin" />
            ) : (
              <>
                Sign In to Dashboard <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </>
            )}
          </button>
        </form>

        <div className="mt-8 text-center text-xs text-slate-500">
          TaptoZervexo • Owners: UDAY & HRUDAY
        </div>
      </div>
    </div>
  );
}
