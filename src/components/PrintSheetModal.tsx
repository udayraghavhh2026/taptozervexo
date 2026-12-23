import React, { useEffect, useState } from 'react';
import { Card } from '../types/card';
import { generateQrDataUrl } from '../utils/qr';
import { X, Printer, Sparkles } from 'lucide-react';

interface PrintSheetModalProps {
  cards: Card[];
  baseUrl: string;
  onClose: () => void;
}

export default function PrintSheetModal({ cards, baseUrl, onClose }: PrintSheetModalProps) {
  const [qrMap, setQrMap] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadQrs() {
      const map: Record<string, string> = {};
      for (const card of cards) {
        const url = `${baseUrl.replace(/\/$/, '')}/c/${card.id}`;
        map[card.id] = await generateQrDataUrl(url, card.id, card.serialNumber, 200);
      }
      setQrMap(map);
      setLoading(false);
    }
    loadQrs();
  }, [cards, baseUrl]);

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex flex-col overflow-y-auto p-4 sm:p-8">
      {/* Top Bar (Hidden on print) */}
      <div className="print:hidden max-w-5xl mx-auto w-full flex items-center justify-between bg-[#0B1F3A] border border-white/10 rounded-2xl p-4 mb-6 shadow-xl">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-[#14D8C8] text-black font-bold flex items-center justify-center">
            <Printer className="w-5 h-5" />
          </div>
          <div>
            <h2 className="font-bold text-white text-base">Print Sheet Grid ({cards.length} Cards)</h2>
            <p className="text-xs text-slate-300">Ready for A4 / Letter sheet printing.</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={handlePrint}
            disabled={loading}
            className="px-5 py-2.5 rounded-xl bg-[#14D8C8] text-black font-bold text-xs hover:bg-[#14D8C8]/90 transition-all flex items-center gap-2 cursor-pointer shadow-md"
          >
            <Printer className="w-4 h-4" /> Print Sheet Now
          </button>
          <button
            onClick={onClose}
            className="p-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-slate-300 hover:text-white transition-all"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Printable Area */}
      <div className="max-w-5xl mx-auto w-full bg-white text-black p-8 rounded-3xl shadow-2xl print:shadow-none print:p-0 print:m-0">
        {loading ? (
          <div className="py-20 text-center text-slate-600 flex flex-col items-center justify-center gap-3">
            <div className="w-8 h-8 border-4 border-[#14D8C8] border-t-transparent rounded-full animate-spin" />
            <p className="text-sm font-medium">Generating QR sheet grid...</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-6 print:grid-cols-3 print:gap-4">
            {cards.map((card) => (
              <div
                key={card.id}
                className="border-2 border-dashed border-slate-300 rounded-2xl p-4 flex flex-col items-center justify-center text-center bg-white page-break-inside-avoid shadow-sm"
              >
                <div className="text-[11px] font-bold text-slate-700 mb-1 truncate max-w-full">
                  {card.businessName}
                </div>
                {qrMap[card.id] ? (
                  <img src={qrMap[card.id]} alt="" className="w-32 h-auto object-contain my-1" />
                ) : (
                  <div className="w-32 h-32 bg-slate-100 rounded animate-pulse" />
                )}
                <div className="mt-1">
                  <div className="font-mono font-bold text-xs text-black">
                    {card.id} ({card.serialNumber})
                  </div>
                  <div className="text-[10px] text-slate-500">{card.batchName}</div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
