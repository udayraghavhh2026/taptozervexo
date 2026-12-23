import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { cardRepo } from '../data/CardRepository';
import { Card } from '../types/card';
import { getLinkIcon, formatLinkHref } from '../utils/links';
import { downloadVCard } from '../utils/vcard';
import { AlertCircle, CheckCircle2 } from 'lucide-react';

export default function PublicCardPage() {
  const { id } = useParams<{ id: string }>();
  const [card, setCard] = useState<Card | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (id) {
      const found = cardRepo.getCard(id);
      setCard(found);

      if (found && found.status === 'active') {
        // 30-minute deduplication check for tap count
        const tapStorageKey = `zervexo_tap_${found.id}`;
        const lastTapTime = localStorage.getItem(tapStorageKey);
        const now = Date.now();
        const THIRTY_MINUTES = 30 * 60 * 1000;

        if (!lastTapTime || now - parseInt(lastTapTime, 10) > THIRTY_MINUTES) {
          cardRepo.incrementTap(found.id);
          localStorage.setItem(tapStorageKey, now.toString());
          const refreshed = cardRepo.getCard(id);
          if (refreshed) setCard(refreshed);
        }
      }
      setLoading(false);
    }
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#05070A] flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-[#14D8C8] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!card) {
    return (
      <div className="min-h-screen bg-[#05070A] text-white flex flex-col items-center justify-center p-6 text-center">
        <div className="w-16 h-16 rounded-2xl bg-rose-500/10 text-rose-400 flex items-center justify-center mb-4">
          <AlertCircle className="w-8 h-8" />
        </div>
        <h1 className="text-2xl font-black mb-2">Card Not Found</h1>
        <p className="text-slate-400 text-sm max-w-sm mb-6">
          The smart NFC card you are trying to reach does not exist or has an invalid ID.
        </p>
        <div className="px-4 py-2 rounded-xl bg-white/5 text-xs text-slate-400 font-mono">
          ID: {id}
        </div>
      </div>
    );
  }

  // State checks
  if (card.status === 'not_setup') {
    return (
      <div className="min-h-screen bg-[#05070A] text-white flex flex-col items-center justify-center p-6 text-center">
        <div className="w-16 h-16 rounded-2xl bg-amber-500/10 text-amber-400 flex items-center justify-center mb-4">
          <AlertCircle className="w-8 h-8" />
        </div>
        <h1 className="text-2xl font-black mb-2">Card Not Activated Yet</h1>
        <p className="text-slate-400 text-sm max-w-sm mb-6">
          This TaptoZervexo NFC smart card has not been configured or activated by the business owner yet.
        </p>
        <div className="text-xs text-[#14D8C8] font-mono">
          Batch: {card.batchName} • ID: {card.id} ({card.serialNumber})
        </div>
      </div>
    );
  }

  if (card.status === 'inactive') {
    return (
      <div className="min-h-screen bg-[#05070A] text-white flex flex-col items-center justify-center p-6 text-center">
        <div className="w-16 h-16 rounded-2xl bg-rose-500/10 text-rose-400 flex items-center justify-center mb-4">
          <AlertCircle className="w-8 h-8" />
        </div>
        <h1 className="text-2xl font-black mb-2">Card Currently Inactive</h1>
        <p className="text-slate-400 text-sm max-w-sm mb-6">
          This TaptoZervexo smart card has been deactivated. Please contact the business for assistance.
        </p>
      </div>
    );
  }

  const handleLinkClick = (linkId: string, linkType: string) => {
    cardRepo.incrementLinkClick(card.id, linkId);
    if (linkType === 'save_contact') {
      downloadVCard(card.contact, card.businessName);
    }
  };

  const enabledLinks = card.links.filter((l) => l.enabled).sort((a, b) => a.order - b.order);

  return (
    <div className="min-h-screen bg-[#05070A] text-white flex flex-col items-center justify-between p-4 sm:p-6 relative overflow-hidden">
      {/* Background Glow */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[500px] h-[500px] bg-[#14D8C8]/10 rounded-full blur-[120px] pointer-events-none" />

      <div className="w-full max-w-md mx-auto flex-1 flex flex-col items-center justify-center py-8 relative z-10 space-y-6">
        {/* Business Header */}
        <div className="text-center space-y-3 w-full">
          <div className="w-24 h-24 rounded-full bg-gradient-to-br from-[#14D8C8] to-[#0B1F3A] p-1 mx-auto shadow-xl shadow-[#14D8C8]/20">
            <div className="w-full h-full rounded-full bg-black overflow-hidden flex items-center justify-center">
              {card.logo ? (
                <img src={card.logo} alt="" className="w-full h-full object-cover" />
              ) : (
                <span className="font-black text-3xl text-[#14D8C8]">
                  {card.businessName.charAt(0)}
                </span>
              )}
            </div>
          </div>

          <div className="space-y-1 px-4">
            <h1 className="text-2xl font-black tracking-tight text-white flex items-center justify-center gap-2">
              {card.businessName}
              <CheckCircle2 className="w-5 h-5 text-[#14D8C8]" />
            </h1>
            <p className="text-sm text-[#14D8C8] font-medium">{card.tagline}</p>
            {card.contact.address && (
              <p className="text-xs text-slate-400 pt-1">{card.contact.address}</p>
            )}
          </div>
        </div>

        {/* Links Stack */}
        <div className="w-full space-y-3.5 pt-2">
          {enabledLinks.length === 0 ? (
            <div className="p-8 text-center bg-black/40 border border-white/10 rounded-2xl text-slate-400 text-sm">
              No active links available on this card.
            </div>
          ) : (
            enabledLinks.map((link) => {
              const IconComp = getLinkIcon(link.type);
              const href = formatLinkHref(link, card.contact);
              const isVCard = link.type === 'save_contact';

              return (
                <a
                  key={link.id}
                  href={href}
                  onClick={() => handleLinkClick(link.id, link.type)}
                  target={isVCard ? '_self' : '_blank'}
                  rel="noopener noreferrer"
                  className="w-full p-4 rounded-2xl bg-[#0B1F3A]/70 hover:bg-[#0B1F3A] border border-white/10 hover:border-[#14D8C8]/50 flex items-center justify-between text-white font-medium shadow-lg hover:shadow-[#14D8C8]/10 transition-all duration-200 group cursor-pointer"
                >
                  <div className="flex items-center gap-3.5">
                    <div className="w-10 h-10 rounded-xl bg-[#14D8C8]/15 text-[#14D8C8] flex items-center justify-center group-hover:scale-105 transition-transform">
                      <IconComp className="w-5 h-5" />
                    </div>
                    <span className="text-sm font-bold tracking-tight text-slate-100 group-hover:text-[#14D8C8] transition-colors">
                      {link.label}
                    </span>
                  </div>
                  <div className="w-7 h-7 rounded-full bg-white/5 flex items-center justify-center text-slate-400 group-hover:text-black group-hover:bg-[#14D8C8] transition-all">
                    →
                  </div>
                </a>
              );
            })
          )}
        </div>

        {/* Tap Count Badge */}
        <div className="pt-4 flex items-center justify-center">
          <div className="px-4 py-2 rounded-full bg-white/5 border border-white/10 text-xs text-slate-300 font-mono flex items-center gap-2">
            <span>👆</span>
            <span>{card.tapCount.toLocaleString()} taps</span>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="w-full py-4 text-center text-xs text-slate-500 font-medium relative z-10 border-t border-white/5 mt-4 space-y-1">
        <div>Powered by <span className="text-[#14D8C8] font-bold">TaptoZervexo</span></div>
        <div className="text-[11px] text-slate-400">Created by <span className="text-white font-semibold">UDAY & HRUDAY</span></div>
      </footer>
    </div>
  );
}
