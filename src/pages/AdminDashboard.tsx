import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { cardRepo } from '../data/CardRepository';
import { Card, CardStatus, PrintStatus } from '../types/card';
import { generateQrDataUrl } from '../utils/qr';
import JSZip from 'jszip';
import PrintSheetModal from '../components/PrintSheetModal';
import {
  CreditCard,
  Activity,
  MousePointerClick,
  PlusCircle,
  Search,
  ExternalLink,
  Edit3,
  CheckCircle,
  XCircle,
  AlertCircle,
  Copy,
  Check,
  FileSpreadsheet,
  QrCode,
  Sparkles,
  Printer,
  Tag,
} from 'lucide-react';

export default function AdminDashboard() {
  const navigate = useNavigate();
  const [cards, setCards] = useState<Card[]>(() => cardRepo.listCards());
  const settings = cardRepo.getSettings();

  // Generation state
  const [genCount, setGenCount] = useState<number>(10);
  const [genBatch, setGenBatch] = useState<string>('Batch-New-2026');
  const [generating, setGenerating] = useState<boolean>(false);
  const [lastGenerated, setLastGenerated] = useState<Card[] | null>(null);

  // Search & Filter state
  const [searchQuery, setSearchQuery] = useState('');
  const [findIdQuery, setFindIdQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [printStatusFilter, setPrintStatusFilter] = useState<string>('all');
  const [batchFilter, setBatchFilter] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'taps_desc' | 'newest' | 'name'>('taps_desc');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [showPrintModal, setShowPrintModal] = useState(false);

  // Computed stats
  const stats = useMemo(() => {
    const totalCards = cards.length;
    const activeCards = cards.filter((c) => c.status === 'active').length;
    const totalTaps = cards.reduce((sum, c) => sum + (c.tapCount || 0), 0);
    const totalClicks = cards.reduce((sum, c) => {
      const cardClicks = c.links?.reduce((ls, l) => ls + (l.clicks || 0), 0) || 0;
      return sum + cardClicks;
    }, 0);
    return { totalCards, activeCards, totalTaps, totalClicks };
  }, [cards]);

  const batches = useMemo(() => {
    const set = new Set(cards.map((c) => c.batchName));
    return Array.from(set);
  }, [cards]);

  const filteredCards = useMemo(() => {
    return cards
      .filter((c) => {
        const matchesSearch =
          c.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
          c.serialNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
          c.businessName.toLowerCase().includes(searchQuery.toLowerCase()) ||
          c.batchName.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesStatus = statusFilter === 'all' || c.status === statusFilter;
        const matchesPrintStatus = printStatusFilter === 'all' || c.printStatus === printStatusFilter;
        const matchesBatch = batchFilter === 'all' || c.batchName === batchFilter;
        return matchesSearch && matchesStatus && matchesPrintStatus && matchesBatch;
      })
      .sort((a, b) => {
        if (sortBy === 'taps_desc') return b.tapCount - a.tapCount;
        if (sortBy === 'newest') return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
        return a.businessName.localeCompare(b.businessName);
      });
  }, [cards, searchQuery, statusFilter, printStatusFilter, batchFilter, sortBy]);

  const handleFindById = (e: React.FormEvent) => {
    e.preventDefault();
    if (!findIdQuery.trim()) return;
    const found = cardRepo.getCard(findIdQuery.trim());
    if (found) {
      navigate(`/admin/cards/${found.id}`);
    } else {
      alert(`Card with ID "${findIdQuery}" not found.`);
    }
  };

  const handleGenerateCards = (e: React.FormEvent) => {
    e.preventDefault();
    setGenerating(true);
    setTimeout(() => {
      const newBatchCards = cardRepo.createCards(genBatch, Number(genCount));
      const updated = cardRepo.listCards();
      setCards(updated);
      setLastGenerated(newBatchCards);
      setGenerating(false);
    }, 300);
  };

  const handleStatusChange = (id: string, currentStatus: CardStatus) => {
    let next: CardStatus = 'active';
    if (currentStatus === 'active') next = 'inactive';
    else if (currentStatus === 'inactive') next = 'active';
    else next = 'active';

    cardRepo.setCardStatus(id, next);
    setCards(cardRepo.listCards());
  };

  const handlePrintStatusChange = (id: string, printStatus: PrintStatus) => {
    cardRepo.setPrintStatus(id, printStatus);
    setCards(cardRepo.listCards());
  };

  const copyCardUrl = (id: string) => {
    const url = `${settings.baseUrl.replace(/\/$/, '')}/c/${id}`;
    navigator.clipboard.writeText(url);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const downloadCsv = (targetCards: Card[]) => {
    const headers = ['Card ID', 'Serial', 'Public URL', 'Batch Name', 'Status', 'Print Status', 'Business Name', 'Tap Count'];
    const rows = targetCards.map((c) => [
      c.id,
      c.serialNumber,
      `${settings.baseUrl.replace(/\/$/, '')}/c/${c.id}`,
      c.batchName,
      c.status,
      c.printStatus,
      `"${c.businessName.replace(/"/g, '""')}"`,
      c.tapCount,
    ]);

    const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `zervexo_cards_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const downloadQrZip = async (targetCards: Card[]) => {
    const zip = new JSZip();
    const qrFolder = zip.folder('zervexo_qr_codes');

    for (const card of targetCards) {
      const url = `${settings.baseUrl.replace(/\/$/, '')}/c/${card.id}`;
      // Generates QR with serial & ID printed underneath
      const dataUrl = await generateQrDataUrl(url, card.id, card.serialNumber, 400);
      const base64Data = dataUrl.replace(/^data:image\/png;base64,/, '');
      qrFolder?.file(`${card.id}_${card.serialNumber}_${card.businessName.replace(/[^a-zA-Z0-9]/g, '_')}.png`, base64Data, { base64: true });
    }

    const content = await zip.generateAsync({ type: 'blob' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(content);
    link.download = `zervexo_qrcodes_${Date.now()}.zip`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-8 pb-12">
      {showPrintModal && (
        <PrintSheetModal
          cards={filteredCards.length > 0 ? filteredCards : cards}
          baseUrl={settings.baseUrl}
          onClose={() => setShowPrintModal(false)}
        />
      )}

      {/* Top Header & Welcome */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 bg-gradient-to-r from-[#0B1F3A]/80 to-black/60 p-6 rounded-3xl border border-white/10 backdrop-blur-xl">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-[#14D8C8] mb-1">
            <Sparkles className="w-3.5 h-3.5" /> NFC Card Platform
          </div>
          <h1 className="text-3xl font-black tracking-tight text-white">Cards & Batch Dashboard</h1>
          <p className="text-slate-400 text-sm mt-1">Manage smart NFC cards, batch generate QR codes, and monitor live tap analytics.</p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Find by ID Quick Box */}
          <form onSubmit={handleFindById} className="flex items-center gap-2 bg-black/40 border border-white/10 rounded-2xl px-3 py-1.5">
            <Search className="w-4 h-4 text-slate-400 shrink-0" />
            <input
              type="text"
              value={findIdQuery}
              onChange={(e) => setFindIdQuery(e.target.value)}
              placeholder="Find by ID (e.g. CAFE982X)"
              className="bg-transparent text-white text-xs placeholder-slate-500 focus:outline-none w-36 uppercase font-mono"
            />
            <button type="submit" className="px-2 py-1 bg-[#14D8C8] text-black text-xs font-bold rounded-xl hover:bg-[#14D8C8]/90">
              Go
            </button>
          </form>

          <button
            onClick={() => setShowPrintModal(true)}
            className="px-4 py-2.5 rounded-xl bg-purple-500/20 hover:bg-purple-500/30 border border-purple-500/40 text-xs font-bold text-purple-300 flex items-center gap-2 transition-all"
          >
            <Printer className="w-4 h-4" /> Print Sheet A4
          </button>

          <button
            onClick={() => downloadCsv(cards)}
            className="px-4 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-semibold text-slate-200 flex items-center gap-2 transition-all"
          >
            <FileSpreadsheet className="w-4 h-4 text-[#14D8C8]" /> Export CSV
          </button>
          <button
            onClick={() => downloadQrZip(cards)}
            className="px-4 py-2.5 rounded-xl bg-[#14D8C8] hover:bg-[#14D8C8]/90 text-black text-xs font-bold flex items-center gap-2 shadow-lg shadow-[#14D8C8]/20 transition-all"
          >
            <QrCode className="w-4 h-4" /> Download QR (ZIP)
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-[#0B1F3A]/40 border border-white/10 rounded-2xl p-5 backdrop-blur-md">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Total Cards</span>
            <div className="w-9 h-9 rounded-xl bg-[#14D8C8]/10 text-[#14D8C8] flex items-center justify-center">
              <CreditCard className="w-5 h-5" />
            </div>
          </div>
          <div className="text-3xl font-black text-white">{stats.totalCards}</div>
          <div className="text-xs text-slate-400 mt-1">Registered in system</div>
        </div>

        <div className="bg-[#0B1F3A]/40 border border-white/10 rounded-2xl p-5 backdrop-blur-md">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Active Cards</span>
            <div className="w-9 h-9 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center">
              <Activity className="w-5 h-5" />
            </div>
          </div>
          <div className="text-3xl font-black text-white">{stats.activeCards}</div>
          <div className="text-xs text-emerald-400 mt-1 font-medium">Ready for tapping</div>
        </div>

        <div className="bg-[#0B1F3A]/40 border border-white/10 rounded-2xl p-5 backdrop-blur-md">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Total Taps</span>
            <div className="w-9 h-9 rounded-xl bg-sky-500/10 text-sky-400 flex items-center justify-center">
              <Sparkles className="w-5 h-5" />
            </div>
          </div>
          <div className="text-3xl font-black text-white">{stats.totalTaps.toLocaleString()}</div>
          <div className="text-xs text-sky-400 mt-1 font-medium">Visitor card scans</div>
        </div>

        <div className="bg-[#0B1F3A]/40 border border-white/10 rounded-2xl p-5 backdrop-blur-md">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Link Clicks</span>
            <div className="w-9 h-9 rounded-xl bg-purple-500/10 text-purple-400 flex items-center justify-center">
              <MousePointerClick className="w-5 h-5" />
            </div>
          </div>
          <div className="text-3xl font-black text-white">{stats.totalClicks.toLocaleString()}</div>
          <div className="text-xs text-purple-400 mt-1 font-medium">Outbound clicks</div>
        </div>
      </div>

      {/* Batch Generator Panel */}
      <div className="bg-[#0B1F3A]/50 border border-white/10 rounded-3xl p-6 backdrop-blur-xl">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-xl bg-[#14D8C8]/20 text-[#14D8C8] flex items-center justify-center font-bold">
            <PlusCircle className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-white">Generate New Card Batch</h2>
            <p className="text-xs text-slate-400">Instantly create unique cards with auto-assigned serial numbers (#001, #002...).</p>
          </div>
        </div>

        <form onSubmit={handleGenerateCards} className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
              Batch Name
            </label>
            <input
              type="text"
              value={genBatch}
              onChange={(e) => setGenBatch(e.target.value)}
              required
              className="w-full px-4 py-3 bg-black/40 border border-white/10 rounded-2xl text-white text-sm focus:outline-none focus:border-[#14D8C8]"
              placeholder="e.g. Batch-Summer-2026"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
              Quantity (1 - 500)
            </label>
            <input
              type="number"
              min="1"
              max="500"
              value={genCount}
              onChange={(e) => setGenCount(Math.min(500, Math.max(1, parseInt(e.target.value) || 1)))}
              required
              className="w-full px-4 py-3 bg-black/40 border border-white/10 rounded-2xl text-white text-sm focus:outline-none focus:border-[#14D8C8]"
            />
          </div>

          <button
            type="submit"
            disabled={generating}
            className="w-full py-3 px-6 rounded-2xl bg-[#14D8C8] text-black font-bold hover:bg-[#14D8C8]/90 transition-all flex items-center justify-center gap-2 text-sm shadow-lg shadow-[#14D8C8]/20 cursor-pointer disabled:opacity-50"
          >
            {generating ? (
              <div className="w-5 h-5 border-2 border-black border-t-transparent rounded-full animate-spin" />
            ) : (
              <>Generate Cards Now</>
            )}
          </button>
        </form>

        {lastGenerated && (
          <div className="mt-6 p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <CheckCircle className="w-6 h-6 text-emerald-400 shrink-0" />
              <div>
                <div className="text-sm font-bold text-emerald-300">
                  Successfully generated {lastGenerated.length} cards in batch "{genBatch}"!
                </div>
                <div className="text-xs text-slate-300">Download batch assets instantly (IDs and serials included):</div>
              </div>
            </div>
            <div className="flex items-center gap-2 w-full md:w-auto">
              <button
                onClick={() => downloadCsv(lastGenerated)}
                className="flex-1 md:flex-none px-4 py-2 rounded-xl bg-black/40 border border-white/10 text-xs font-semibold text-white hover:bg-black/60 transition-all"
              >
                Download CSV
              </button>
              <button
                onClick={() => downloadQrZip(lastGenerated)}
                className="flex-1 md:flex-none px-4 py-2 rounded-xl bg-emerald-500 text-black text-xs font-bold hover:bg-emerald-400 transition-all"
              >
                Download QR (ZIP)
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Cards Table & Filters Section */}
      <div className="bg-[#0B1F3A]/50 border border-white/10 rounded-3xl p-6 backdrop-blur-xl space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by Card ID, Serial (#001), Business Name, or Batch..."
              className="w-full pl-12 pr-4 py-3 bg-black/40 border border-white/10 rounded-2xl text-white placeholder-slate-500 text-sm focus:outline-none focus:border-[#14D8C8]"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-4 py-3 bg-black/40 border border-white/10 rounded-2xl text-slate-300 text-sm focus:outline-none focus:border-[#14D8C8]"
            >
              <option value="all">All Card Statuses</option>
              <option value="active">Active</option>
              <option value="not_setup">Not Setup</option>
              <option value="inactive">Inactive</option>
            </select>

            <select
              value={printStatusFilter}
              onChange={(e) => setPrintStatusFilter(e.target.value)}
              className="px-4 py-3 bg-black/40 border border-white/10 rounded-2xl text-slate-300 text-sm focus:outline-none focus:border-[#14D8C8]"
            >
              <option value="all">All Print Statuses</option>
              <option value="not_printed">Not Printed</option>
              <option value="printed">Printed</option>
              <option value="sold">Sold</option>
            </select>

            <select
              value={batchFilter}
              onChange={(e) => setBatchFilter(e.target.value)}
              className="px-4 py-3 bg-black/40 border border-white/10 rounded-2xl text-slate-300 text-sm focus:outline-none focus:border-[#14D8C8]"
            >
              <option value="all">All Batches</option>
              {batches.map((b) => (
                <option key={b} value={b}>
                  {b}
                </option>
              ))}
            </select>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="px-4 py-3 bg-black/40 border border-white/10 rounded-2xl text-slate-300 text-sm focus:outline-none focus:border-[#14D8C8]"
            >
              <option value="taps_desc">Sort: Most Taps</option>
              <option value="newest">Sort: Newest</option>
              <option value="name">Sort: Business Name</option>
            </select>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto rounded-2xl border border-white/10">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-black/60 border-b border-white/10 text-xs font-bold text-slate-400 uppercase tracking-wider">
                <th className="p-4">Card ID / Serial</th>
                <th className="p-4">Business</th>
                <th className="p-4">Status</th>
                <th className="p-4">Print Status</th>
                <th className="p-4">Batch</th>
                <th className="p-4">Taps</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 text-sm">
              {filteredCards.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-slate-400">
                    No cards found matching your search or filters.
                  </td>
                </tr>
              ) : (
                filteredCards.map((card) => {
                  return (
                    <tr key={card.id} className="hover:bg-white/5 transition-colors group">
                      <td className="p-4 font-mono">
                        <div className="font-bold text-[#14D8C8] flex items-center gap-1.5">
                          {card.id}
                          <span className="text-xs px-2 py-0.5 rounded-lg bg-purple-500/20 text-purple-300 font-bold">
                            {card.serialNumber}
                          </span>
                        </div>
                        <div className="text-[11px] text-slate-400">{card.batchName}</div>
                      </td>

                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-xl bg-black/40 border border-white/10 flex items-center justify-center overflow-hidden shrink-0">
                            {card.logo ? (
                              <img src={card.logo} alt="" className="w-full h-full object-cover" />
                            ) : (
                              <span className="font-black text-[#14D8C8] text-xs">
                                {card.businessName.charAt(0)}
                              </span>
                            )}
                          </div>
                          <div>
                            <div className="font-bold text-white">{card.businessName}</div>
                            <div className="text-xs text-slate-400 truncate max-w-xs">{card.tagline}</div>
                          </div>
                        </div>
                      </td>

                      <td className="p-4">
                        <button
                          onClick={() => handleStatusChange(card.id, card.status)}
                          className={`px-3 py-1 rounded-full text-xs font-bold inline-flex items-center gap-1.5 transition-all cursor-pointer ${
                            card.status === 'active'
                              ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 hover:bg-emerald-500/30'
                              : card.status === 'not_setup'
                              ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30 hover:bg-amber-500/30'
                              : 'bg-rose-500/20 text-rose-300 border border-rose-500/30 hover:bg-rose-500/30'
                          }`}
                          title="Click to toggle status"
                        >
                          {card.status === 'active' && <CheckCircle className="w-3.5 h-3.5" />}
                          {card.status === 'not_setup' && <AlertCircle className="w-3.5 h-3.5" />}
                          {card.status === 'inactive' && <XCircle className="w-3.5 h-3.5" />}
                          {card.status.replace('_', ' ')}
                        </button>
                      </td>

                      <td className="p-4">
                        <select
                          value={card.printStatus || 'not_printed'}
                          onChange={(e) => handlePrintStatusChange(card.id, e.target.value as PrintStatus)}
                          className={`px-2.5 py-1 rounded-xl text-xs font-bold border focus:outline-none cursor-pointer ${
                            card.printStatus === 'sold'
                              ? 'bg-purple-500/20 text-purple-300 border-purple-500/40'
                              : card.printStatus === 'printed'
                              ? 'bg-sky-500/20 text-sky-300 border-sky-500/40'
                              : 'bg-slate-500/20 text-slate-300 border-slate-500/40'
                          }`}
                        >
                          <option value="not_printed" className="bg-black text-white">Not Printed</option>
                          <option value="printed" className="bg-black text-white">Printed</option>
                          <option value="sold" className="bg-black text-white">Sold</option>
                        </select>
                      </td>

                      <td className="p-4 text-xs font-medium text-slate-300">{card.batchName}</td>

                      <td className="p-4 font-mono font-bold text-sky-400">{card.tapCount.toLocaleString()}</td>

                      <td className="p-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => copyCardUrl(card.id)}
                            className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white transition-all"
                            title="Copy Public URL"
                          >
                            {copiedId === card.id ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                          </button>

                          <a
                            href={`/c/${card.id}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white transition-all"
                            title="Open Public Card"
                          >
                            <ExternalLink className="w-4 h-4" />
                          </a>

                          <button
                            onClick={async () => {
                              const url = `${settings.baseUrl.replace(/\/$/, '')}/c/${card.id}`;
                              const dataUrl = await generateQrDataUrl(url, card.id, card.serialNumber, 400);
                              const link = document.createElement('a');
                              link.href = dataUrl;
                              link.download = `QR_${card.id}_${card.serialNumber}_${card.businessName.replace(/[^a-zA-Z0-9]/g, '_')}.png`;
                              document.body.appendChild(link);
                              link.click();
                              document.body.removeChild(link);
                            }}
                            className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white transition-all"
                            title="Download Single QR with ID & Serial"
                          >
                            <QrCode className="w-4 h-4 text-[#14D8C8]" />
                          </button>

                          <button
                            onClick={() => navigate(`/admin/cards/${card.id}`)}
                            className="px-3 py-2 rounded-xl bg-[#14D8C8]/15 hover:bg-[#14D8C8]/25 text-[#14D8C8] text-xs font-bold transition-all flex items-center gap-1.5"
                          >
                            <Edit3 className="w-3.5 h-3.5" /> Edit
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
