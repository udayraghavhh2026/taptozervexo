import React from 'react';
import { Link } from 'react-router-dom';
import { cardRepo } from '../data/CardRepository';
import {
  Sparkles,
  Smartphone,
  Zap,
  ArrowRight,
  ExternalLink,
  Lock,
  CheckCircle2,
  Share2,
  Layers,
} from 'lucide-react';

export default function LandingPage() {
  const settings = cardRepo.getSettings();
  const cards = cardRepo.listCards().filter((c) => c.status === 'active');

  return (
    <div className="min-h-screen bg-[#05070A] text-white selection:bg-[#14D8C8] selection:text-black overflow-x-hidden relative">
      {/* Animated 3D Floating Glow Orbs in Background */}
      <div className="absolute top-20 left-1/4 w-[500px] h-[500px] bg-[#14D8C8]/15 rounded-full blur-[140px] animate-pulse-glow pointer-events-none" />
      <div className="absolute top-1/2 right-10 w-[450px] h-[450px] bg-[#0B1F3A]/60 rounded-full blur-[130px] animate-float pointer-events-none" />
      <div className="absolute bottom-20 left-10 w-[400px] h-[400px] bg-[#14D8C8]/10 rounded-full blur-[150px] animate-float-delayed pointer-events-none" />

      {/* Header */}
      <header className="border-b border-white/10 bg-[#0B1F3A]/60 backdrop-blur-2xl sticky top-0 z-50 shadow-2xl">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          <div className="flex items-center gap-3.5 group cursor-pointer" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
            <div className="w-12 h-12 rounded-2xl bg-black border border-white/10 overflow-hidden flex items-center justify-center shadow-xl shadow-[#14D8C8]/30 group-hover:scale-105 transition-transform duration-300 shrink-0">
              {settings.brandLogo ? (
                <img src={settings.brandLogo} alt="" className="w-full h-full object-cover" />
              ) : (
                <span className="font-black text-2xl text-[#14D8C8]">Z</span>
              )}
            </div>
            <div>
              <span className="font-black text-xl tracking-tight bg-gradient-to-r from-white via-slate-200 to-[#14D8C8] bg-clip-text text-transparent">
                {settings.appName}
              </span>
              <span className="block text-[11px] text-[#14D8C8] font-medium tracking-wide">Created by UDAY & HRUDAY</span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Link
              to="/admin/login"
              className="px-4 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-bold text-slate-200 flex items-center gap-2 transition-all duration-300 hover:border-[#14D8C8]/40 hover:scale-105"
            >
              <Lock className="w-3.5 h-3.5 text-[#14D8C8]" /> Admin Portal
            </Link>
            <a
              href="#cards-showcase"
              className="px-5 py-2.5 rounded-xl bg-[#14D8C8] hover:bg-[#14D8C8]/90 text-black text-xs font-extrabold flex items-center gap-2 shadow-lg shadow-[#14D8C8]/30 transition-all duration-300 hover:scale-105"
            >
              Explore Cards <ArrowRight className="w-4 h-4" />
            </a>
          </div>
        </div>
      </header>

      {/* Hero Section with 3D Depth */}
      <section className="relative pt-24 pb-32 px-4 perspective-1000">
        <div className="max-w-4xl mx-auto text-center space-y-8 relative z-10">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#14D8C8]/15 border border-[#14D8C8]/30 text-[#14D8C8] text-xs font-bold uppercase tracking-widest shadow-lg shadow-[#14D8C8]/10 animate-float">
            <Sparkles className="w-3.5 h-3.5" /> Next-Gen NFC & QR Networking by UDAY & HRUDAY
          </div>

          <h1 className="text-5xl sm:text-7xl lg:text-8xl font-black tracking-tight leading-[1.1] drop-shadow-2xl">
            One Tap. <br />
            <span className="bg-gradient-to-r from-[#14D8C8] via-teal-200 to-sky-400 bg-clip-text text-transparent">
              Endless Possibilities.
            </span>
          </h1>

          <p className="text-lg sm:text-xl text-slate-300 max-w-2xl mx-auto font-normal leading-relaxed">
            Empower your brand with smart NFC and QR business cards. Share your socials, menus, WhatsApp, and contacts instantly with 3D immersive style.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-5 pt-4">
            <a
              href="#cards-showcase"
              className="w-full sm:w-auto px-8 py-4 rounded-2xl bg-[#14D8C8] hover:bg-[#14D8C8]/90 text-black font-extrabold text-base flex items-center justify-center gap-3 shadow-2xl shadow-[#14D8C8]/40 transition-all duration-300 hover:scale-105 cursor-pointer"
            >
              Explore Smart Cards <ArrowRight className="w-5 h-5" />
            </a>
            <Link
              to="/admin"
              className="w-full sm:w-auto px-8 py-4 rounded-2xl bg-[#0B1F3A]/80 hover:bg-[#0B1F3A] border border-white/10 hover:border-[#14D8C8]/50 text-white font-bold text-base flex items-center justify-center gap-3 transition-all duration-300 hover:scale-105 shadow-xl"
            >
              Admin Dashboard <ExternalLink className="w-4 h-4 text-[#14D8C8]" />
            </Link>
          </div>
        </div>
      </section>

      {/* Feature Grid with 3D Tilt Cards */}
      <section className="py-20 px-4 max-w-7xl mx-auto relative z-10">
        <div className="text-center max-w-2xl mx-auto mb-16 space-y-3">
          <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#14D8C8] uppercase tracking-widest">
            <Layers className="w-4 h-4" /> Built for Performance
          </div>
          <h2 className="text-3xl sm:text-4xl font-black tracking-tight">Designed for Modern Professionals</h2>
          <p className="text-slate-400 text-sm">Everything you need to manage smart NFC cards and scale your networking.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
          <div className="card-3d bg-gradient-to-br from-[#0B1F3A]/70 to-black/80 border border-white/10 rounded-3xl p-8 backdrop-blur-2xl space-y-4 shadow-2xl relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-32 h-32 bg-[#14D8C8]/10 rounded-full blur-2xl group-hover:bg-[#14D8C8]/20 transition-all" />
            <div className="w-14 h-14 rounded-2xl bg-[#14D8C8]/20 text-[#14D8C8] flex items-center justify-center shadow-lg shadow-[#14D8C8]/10">
              <Zap className="w-7 h-7" />
            </div>
            <h3 className="text-2xl font-bold tracking-tight">Instant NFC & QR Sharing</h3>
            <p className="text-slate-300 text-sm leading-relaxed">
              Tap any NFC card against a smartphone or scan the high-resolution QR code to open your interactive profile instantly — no app required.
            </p>
          </div>

          <div className="card-3d bg-gradient-to-br from-[#0B1F3A]/70 to-black/80 border border-white/10 rounded-3xl p-8 backdrop-blur-2xl space-y-4 shadow-2xl relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-32 h-32 bg-sky-500/10 rounded-full blur-2xl group-hover:bg-sky-500/20 transition-all" />
            <div className="w-14 h-14 rounded-2xl bg-sky-500/20 text-sky-400 flex items-center justify-center shadow-lg shadow-sky-500/10">
              <Share2 className="w-7 h-7" />
            </div>
            <h3 className="text-2xl font-bold tracking-tight">Up to 10 Dynamic Links</h3>
            <p className="text-slate-300 text-sm leading-relaxed">
              Connect Instagram, WhatsApp, website, Google Reviews, vCard contact download, payments, and custom links all in one place.
            </p>
          </div>
        </div>
      </section>

      {/* Active Cards Showcase Section with 3D Depth */}
      <section id="cards-showcase" className="py-24 px-4 max-w-7xl mx-auto relative z-10">
        <div className="text-center max-w-2xl mx-auto mb-16 space-y-3">
          <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#14D8C8] uppercase tracking-widest animate-pulse">
            <Smartphone className="w-4 h-4" /> Active Smart Cards
          </div>
          <h2 className="text-3xl sm:text-4xl font-black tracking-tight">Explore Active Smart Cards</h2>
          <p className="text-slate-400 text-sm">Interactive smart NFC profiles powered by TaptoZervexo.</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {cards.map((card) => (
            <div
              key={card.id}
              className="card-3d bg-gradient-to-b from-[#0B1F3A]/80 to-black/90 border border-white/10 hover:border-[#14D8C8]/60 rounded-3xl p-7 backdrop-blur-2xl transition-all duration-300 flex flex-col justify-between group shadow-2xl relative overflow-hidden"
            >
              <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-[#14D8C8] to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              
              <div className="space-y-5">
                <div className="flex items-center justify-between">
                  <div className="w-16 h-16 rounded-2xl bg-black border border-white/10 overflow-hidden flex items-center justify-center shadow-xl group-hover:scale-105 transition-transform">
                    {card.logo ? (
                      <img src={card.logo} alt="" className="w-full h-full object-cover" />
                    ) : (
                      <span className="font-black text-2xl text-[#14D8C8]">{card.businessName.charAt(0)}</span>
                    )}
                  </div>
                  <span className="font-mono text-xs px-3 py-1 rounded-xl bg-white/10 text-[#14D8C8] border border-white/5 shadow-inner">
                    {card.id}
                  </span>
                </div>

                <div>
                  <h3 className="text-xl font-bold text-white group-hover:text-[#14D8C8] transition-colors">
                    {card.businessName}
                  </h3>
                  <p className="text-xs text-slate-400 mt-1.5 line-clamp-2 leading-relaxed">{card.tagline}</p>
                </div>

                <div className="flex items-center gap-2 text-xs text-slate-300 pt-3 border-t border-white/10 font-medium">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  <span>{card.links.filter((l) => l.enabled).length} active links</span>
                  <span className="ml-auto font-mono text-[#14D8C8] bg-[#14D8C8]/10 px-2 py-0.5 rounded-lg">
                    👆 {card.tapCount.toLocaleString()} taps
                  </span>
                </div>
              </div>

              <div className="pt-6">
                <Link
                  to={`/c/${card.id}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-3.5 px-4 rounded-2xl bg-[#14D8C8]/15 hover:bg-[#14D8C8] text-[#14D8C8] hover:text-black font-extrabold text-xs flex items-center justify-center gap-2 shadow-lg shadow-[#14D8C8]/10 hover:shadow-[#14D8C8]/30 transition-all duration-300"
                >
                  Open Public Card Page <ExternalLink className="w-4 h-4" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/10 py-12 px-4 bg-black/80 backdrop-blur-xl text-center text-xs text-slate-400 space-y-3 relative z-10">
        <div>Powered by <span className="text-[#14D8C8] font-bold">TaptoZervexo</span> • Created by <span className="text-white font-bold">UDAY & HRUDAY</span></div>
      </footer>
    </div>
  );
}
