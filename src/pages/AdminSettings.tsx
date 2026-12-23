import React, { useState } from 'react';
import { cardRepo } from '../data/CardRepository';
import { Settings, Save, Shield, Lock, Mail, CheckCircle } from 'lucide-react';

export default function AdminSettings() {
  const [settings, setSettings] = useState(() => cardRepo.getSettings());
  const [saved, setSaved] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    cardRepo.saveSettings(settings);
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setSettings({ ...settings, brandLogo: reader.result as string });
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-8 pb-16">
      <div className="bg-[#0B1F3A]/60 p-6 rounded-3xl border border-white/10 backdrop-blur-xl">
        <div className="flex items-center gap-3 mb-1">
          <div className="w-10 h-10 rounded-xl bg-[#14D8C8]/20 text-[#14D8C8] flex items-center justify-center font-bold">
            <Settings className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-2xl font-black text-white">Platform Settings</h1>
            <p className="text-xs text-slate-400">Configure global app settings, base domain URLs, and admin credentials.</p>
          </div>
        </div>
      </div>

      {saved && (
        <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-sm flex items-center gap-3">
          <CheckCircle className="w-5 h-5 text-emerald-400" />
          Settings and admin credentials updated successfully!
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-6">
        {/* General Configuration */}
        <div className="bg-[#0B1F3A]/50 border border-white/10 rounded-3xl p-6 backdrop-blur-xl space-y-6">
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-[#14D8C8]" /> General Configuration
          </h2>

          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
              Platform / App Name
            </label>
            <input
              type="text"
              value={settings.appName}
              onChange={(e) => setSettings({ ...settings, appName: e.target.value })}
              required
              className="w-full px-4 py-3 bg-black/40 border border-white/10 rounded-2xl text-white text-sm focus:outline-none focus:border-[#14D8C8]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
              Base Domain URL (Used for QR Codes and Public Cards)
            </label>
            <input
              type="text"
              value={settings.baseUrl}
              onChange={(e) => setSettings({ ...settings, baseUrl: e.target.value })}
              required
              className="w-full px-4 py-3 bg-black/40 border border-white/10 rounded-2xl text-white text-sm font-mono focus:outline-none focus:border-[#14D8C8]"
              placeholder="https://taptozervexo.com"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                Accent Color
              </label>
              <div className="flex items-center gap-3">
                <input
                  type="color"
                  value={settings.accentColor}
                  onChange={(e) => setSettings({ ...settings, accentColor: e.target.value })}
                  className="w-12 h-12 rounded-xl bg-black/40 border border-white/10 cursor-pointer"
                />
                <input
                  type="text"
                  value={settings.accentColor}
                  onChange={(e) => setSettings({ ...settings, accentColor: e.target.value })}
                  className="flex-1 px-4 py-3 bg-black/40 border border-white/10 rounded-2xl text-white font-mono text-sm uppercase"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                Brand Logo
              </label>
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-black/40 border border-white/10 flex items-center justify-center overflow-hidden shrink-0">
                  {settings.brandLogo ? (
                    <img src={settings.brandLogo} alt="" className="w-full h-full object-cover" />
                  ) : (
                    <span className="font-bold text-[#14D8C8]">Z</span>
                  )}
                </div>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleLogoUpload}
                  className="text-xs text-slate-400 file:mr-2 file:py-2 file:px-3 file:rounded-xl file:border-0 file:text-xs file:font-bold file:bg-[#14D8C8]/20 file:text-[#14D8C8]"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Admin Credentials */}
        <div className="bg-[#0B1F3A]/50 border border-white/10 rounded-3xl p-6 backdrop-blur-xl space-y-6">
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <Shield className="w-5 h-5 text-[#14D8C8]" /> Admin Login Credentials
          </h2>
          <p className="text-xs text-slate-400">
            Change your admin dashboard sign-in email and password below.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                Admin Email
              </label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input
                  type="email"
                  value={settings.adminEmail}
                  onChange={(e) => setSettings({ ...settings, adminEmail: e.target.value })}
                  required
                  className="w-full pl-12 pr-4 py-3 bg-black/40 border border-white/10 rounded-2xl text-white text-sm focus:outline-none focus:border-[#14D8C8]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                Admin Password
              </label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input
                  type="password"
                  value={settings.adminPassword}
                  onChange={(e) => setSettings({ ...settings, adminPassword: e.target.value })}
                  required
                  className="w-full pl-12 pr-4 py-3 bg-black/40 border border-white/10 rounded-2xl text-white text-sm font-mono focus:outline-none focus:border-[#14D8C8]"
                />
              </div>
            </div>
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            className="px-8 py-3.5 rounded-2xl bg-[#14D8C8] text-black font-bold text-sm hover:bg-[#14D8C8]/90 transition-all flex items-center gap-2 shadow-lg shadow-[#14D8C8]/20 cursor-pointer"
          >
            <Save className="w-4 h-4" /> Save Settings & Credentials
          </button>
        </div>
      </form>
    </div>
  );
}
