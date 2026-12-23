import React, { useState } from 'react';
import { Outlet, useNavigate, useLocation, Link } from 'react-router-dom';
import { cardRepo } from '../data/CardRepository';
import { LayoutDashboard, Settings as SettingsIcon, LogOut, Menu, X, Shield, Sparkles } from 'lucide-react';

export default function AdminLayout() {
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const settings = cardRepo.getSettings();

  const handleLogout = () => {
    cardRepo.adminLogout();
    navigate('/admin/login');
  };

  const isActive = (path: string) => location.pathname === path;

  return (
    <div className="min-h-screen bg-[#05070A] text-white flex flex-col md:flex-row">
      {/* Sidebar for Desktop */}
      <aside className="hidden md:flex flex-col w-64 bg-[#0B1F3A]/80 border-r border-white/10 p-6 sticky top-0 h-screen">
        <div className="flex items-center gap-3 mb-8">
          <div className="w-11 h-11 rounded-2xl bg-black border border-white/10 overflow-hidden flex items-center justify-center shadow-lg shadow-[#14D8C8]/20 shrink-0">
            {settings.brandLogo ? (
              <img src={settings.brandLogo} alt="" className="w-full h-full object-cover" />
            ) : (
              <span className="font-black text-xl text-[#14D8C8]">Z</span>
            )}
          </div>
          <div>
            <h1 className="font-bold text-lg tracking-tight bg-gradient-to-r from-white via-slate-200 to-[#14D8C8] bg-clip-text text-transparent">
              {settings.appName}
            </h1>
            <p className="text-[11px] text-[#14D8C8] font-medium flex items-center gap-1">
              <Sparkles className="w-3 h-3" /> By UDAY & HRUDAY
            </p>
          </div>
        </div>

        <nav className="space-y-2 flex-1">
          <Link
            to="/admin"
            className={`flex items-center gap-3 px-4 py-3 rounded-xl font-medium text-sm transition-all duration-200 ${
              isActive('/admin')
                ? 'bg-[#14D8C8]/15 text-[#14D8C8] border border-[#14D8C8]/30 shadow-sm'
                : 'text-slate-400 hover:text-white hover:bg-white/5'
            }`}
          >
            <LayoutDashboard className="w-5 h-5" />
            Cards Dashboard
          </Link>
          <Link
            to="/admin/settings"
            className={`flex items-center gap-3 px-4 py-3 rounded-xl font-medium text-sm transition-all duration-200 ${
              isActive('/admin/settings')
                ? 'bg-[#14D8C8]/15 text-[#14D8C8] border border-[#14D8C8]/30 shadow-sm'
                : 'text-slate-400 hover:text-white hover:bg-white/5'
            }`}
          >
            <SettingsIcon className="w-5 h-5" />
            Platform Settings
          </Link>
        </nav>

        <div className="pt-6 border-t border-white/10 space-y-4">
          <div className="bg-black/30 p-3 rounded-xl border border-white/5 text-xs text-slate-400">
            <div className="flex items-center gap-2 text-slate-300 font-medium mb-1">
              <Shield className="w-3.5 h-3.5 text-[#14D8C8]" /> Admin Secured
            </div>
            UDAY & HRUDAY Portal
          </div>
          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium bg-rose-500/10 text-rose-400 hover:bg-rose-500/20 border border-rose-500/20 transition-all"
          >
            <LogOut className="w-4 h-4" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Mobile Top Header */}
      <div className="md:hidden flex items-center justify-between p-4 bg-[#0B1F3A] border-b border-white/10 sticky top-0 z-50">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-black border border-white/10 overflow-hidden flex items-center justify-center shrink-0">
            {settings.brandLogo ? (
              <img src={settings.brandLogo} alt="" className="w-full h-full object-cover" />
            ) : (
              <span className="font-bold text-[#14D8C8]">Z</span>
            )}
          </div>
          <div>
            <span className="font-bold tracking-tight text-white block">{settings.appName}</span>
            <span className="text-[10px] text-[#14D8C8] block">By UDAY & HRUDAY</span>
          </div>
        </div>
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="p-2 text-slate-300 hover:text-white"
        >
          {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Mobile Dropdown Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden fixed inset-0 top-16 bg-[#05070A]/95 backdrop-blur-xl z-50 p-6 flex flex-col space-y-4">
          <Link
            to="/admin"
            onClick={() => setMobileMenuOpen(false)}
            className={`flex items-center gap-3 px-4 py-3 rounded-xl font-medium ${
              isActive('/admin') ? 'bg-[#14D8C8]/20 text-[#14D8C8]' : 'text-slate-300'
            }`}
          >
            <LayoutDashboard className="w-5 h-5" /> Cards Dashboard
          </Link>
          <Link
            to="/admin/settings"
            onClick={() => setMobileMenuOpen(false)}
            className={`flex items-center gap-3 px-4 py-3 rounded-xl font-medium ${
              isActive('/admin/settings') ? 'bg-[#14D8C8]/20 text-[#14D8C8]' : 'text-slate-300'
            }`}
          >
            <SettingsIcon className="w-5 h-5" /> Platform Settings
          </Link>
          <div className="pt-auto mt-8 border-t border-white/10">
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                handleLogout();
              }}
              className="w-full flex items-center justify-center gap-2 py-3 bg-rose-500/20 text-rose-400 rounded-xl font-medium"
            >
              <LogOut className="w-5 h-5" /> Sign Out
            </button>
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <main className="flex-1 overflow-x-hidden p-4 md:p-8">
        <Outlet />
      </main>
    </div>
  );
}
