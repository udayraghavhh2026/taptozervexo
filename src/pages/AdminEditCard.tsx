import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { cardRepo } from '../data/CardRepository';
import { Card, CardLink, LinkType, CardStatus, PrintStatus } from '../types/card';
import { LINK_TYPE_LABELS, getLinkIcon } from '../utils/links';
import { generateQrDataUrl } from '../utils/qr';
import {
  ArrowLeft,
  Save,
  Trash2,
  ChevronUp,
  ChevronDown,
  Sparkles,
  Smartphone,
  CheckCircle,
  Image as ImageIcon,
  Copy,
  Check,
  ExternalLink,
  QrCode,
  AlertTriangle,
} from 'lucide-react';

const ALL_LINK_TYPES: LinkType[] = [
  'instagram',
  'facebook',
  'youtube',
  'whatsapp',
  'save_contact',
  'website',
  'sms',
  'google_review',
  'payment_link',
  'email',
  'custom',
];

export default function AdminEditCard() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const settings = cardRepo.getSettings();

  const [card, setCard] = useState<Card | null>(() => (id ? cardRepo.getCard(id) : null));
  const [saving, setSaving] = useState(false);
  const [successMsg, setSuccessMsg] = useState(false);
  const [qrDataUrl, setQrDataUrl] = useState('');
  const [copiedUrl, setCopiedUrl] = useState(false);

  useEffect(() => {
    if (id) {
      const found = cardRepo.getCard(id);
      if (found) {
        setCard(found);
        generateQrDataUrl(`${settings.baseUrl.replace(/\/$/, '')}/c/${found.id}`, found.id, found.serialNumber, 300).then(setQrDataUrl);
      }
    }
  }, [id, settings.baseUrl]);

  if (!card) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center text-center p-6">
        <AlertTriangle className="w-12 h-12 text-amber-400 mb-4" />
        <h2 className="text-2xl font-bold text-white mb-2">Card Not Found</h2>
        <p className="text-slate-400 text-sm mb-6">The requested card ID does not exist in the system.</p>
        <button
          onClick={() => navigate('/admin')}
          className="px-6 py-3 rounded-2xl bg-[#14D8C8] text-black font-bold text-sm flex items-center gap-2"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Dashboard
        </button>
      </div>
    );
  }

  const handleFieldChange = (field: keyof Card, value: any) => {
    setCard((prev) => (prev ? { ...prev, [field]: value } : null));
  };

  const handleContactChange = (field: keyof Card['contact'], value: string) => {
    setCard((prev) => (prev ? { ...prev, contact: { ...prev.contact, [field]: value } } : null));
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        handleFieldChange('logo', reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAddLink = (type: LinkType) => {
    if (card.links.length >= 10) {
      alert('Maximum limit of 10 links reached.');
      return;
    }
    const info = LINK_TYPE_LABELS[type];
    const newLink: CardLink = {
      id: `l_${Math.random().toString(36).substr(2, 6)}`,
      type,
      label: info.label,
      value: '',
      enabled: true,
      order: card.links.length + 1,
      clicks: 0,
    };
    setCard({
      ...card,
      links: [...card.links, newLink],
    });
  };

  const handleUpdateLink = (linkId: string, updates: Partial<CardLink>) => {
    const nextLinks = card.links.map((l) => (l.id === linkId ? { ...l, ...updates } : l));
    setCard({ ...card, links: nextLinks });
  };

  const handleDeleteLink = (linkId: string) => {
    const nextLinks = card.links.filter((l) => l.id !== linkId).map((l, idx) => ({ ...l, order: idx + 1 }));
    setCard({ ...card, links: nextLinks });
  };

  const handleMoveLink = (index: number, direction: 'up' | 'down') => {
    const links = [...card.links];
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= links.length) return;
    const temp = links[index];
    links[index] = links[targetIndex];
    links[targetIndex] = temp;
    const reordered = links.map((l, idx) => ({ ...l, order: idx + 1 }));
    setCard({ ...card, links: reordered });
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setTimeout(() => {
      cardRepo.updateCard(card.id, card);
      setSaving(false);
      setSuccessMsg(true);
      setTimeout(() => setSuccessMsg(false), 3000);
    }, 300);
  };

  const publicUrl = `${settings.baseUrl.replace(/\/$/, '')}/c/${card.id}`;

  return (
    <div className="space-y-8 pb-16">
      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-[#0B1F3A]/60 p-6 rounded-3xl border border-white/10 backdrop-blur-xl">
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate('/admin')}
            className="p-3 rounded-2xl bg-white/5 hover:bg-white/10 text-slate-300 transition-all"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-[#14D8C8]">
              <Sparkles className="w-3.5 h-3.5" /> Editing NFC Card
            </div>
            <h1 className="text-2xl font-black text-white flex items-center gap-3 flex-wrap">
              {card.businessName}
              <span className="font-mono text-xs px-2.5 py-1 rounded-xl bg-white/10 text-[#14D8C8]">
                {card.id}
              </span>
              <span className="font-mono text-xs px-2.5 py-1 rounded-xl bg-purple-500/20 text-purple-300 font-bold">
                {card.serialNumber}
              </span>
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => {
              navigator.clipboard.writeText(publicUrl);
              setCopiedUrl(true);
              setTimeout(() => setCopiedUrl(false), 2000);
            }}
            className="px-4 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-semibold text-slate-200 flex items-center gap-2 transition-all"
          >
            {copiedUrl ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
            Copy Card Link
          </button>
          <a
            href={`/c/${card.id}`}
            target="_blank"
            rel="noopener noreferrer"
            className="px-4 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-semibold text-slate-200 flex items-center gap-2 transition-all"
          >
            <ExternalLink className="w-4 h-4" /> Open Public Page
          </a>
          <button
            onClick={handleSave}
            disabled={saving}
            className="px-6 py-2.5 rounded-xl bg-[#14D8C8] hover:bg-[#14D8C8]/90 text-black font-bold text-xs flex items-center gap-2 shadow-lg shadow-[#14D8C8]/25 transition-all cursor-pointer"
          >
            {saving ? (
              <div className="w-4 h-4 border-2 border-black border-t-transparent rounded-full animate-spin" />
            ) : (
              <>
                <Save className="w-4 h-4" /> Save Changes
              </>
            )}
          </button>
        </div>
      </div>

      {successMsg && (
        <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-sm flex items-center gap-3">
          <CheckCircle className="w-5 h-5 text-emerald-400" />
          Changes saved successfully! Public card is up to date.
        </div>
      )}

      {/* Main Layout Grid: Form on Left, Mobile Preview on Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Form Settings */}
        <form onSubmit={handleSave} className="lg:col-span-7 space-y-8">
          {/* Card Status & General Info */}
          <div className="bg-[#0B1F3A]/50 border border-white/10 rounded-3xl p-6 backdrop-blur-xl space-y-5">
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-[#14D8C8]" /> General, Status & Physical Tracking
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                  Card Status
                </label>
                <select
                  value={card.status}
                  onChange={(e) => handleFieldChange('status', e.target.value as CardStatus)}
                  className="w-full px-4 py-3 bg-black/40 border border-white/10 rounded-2xl text-white text-sm focus:outline-none focus:border-[#14D8C8]"
                >
                  <option value="active">Active</option>
                  <option value="not_setup">Not Setup</option>
                  <option value="inactive">Inactive</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                  Print Status
                </label>
                <select
                  value={card.printStatus || 'not_printed'}
                  onChange={(e) => handleFieldChange('printStatus', e.target.value as PrintStatus)}
                  className="w-full px-4 py-3 bg-black/40 border border-white/10 rounded-2xl text-white text-sm focus:outline-none focus:border-[#14D8C8]"
                >
                  <option value="not_printed">Not Printed</option>
                  <option value="printed">Printed</option>
                  <option value="sold">Sold</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                  Serial Number
                </label>
                <input
                  type="text"
                  value={card.serialNumber}
                  onChange={(e) => handleFieldChange('serialNumber', e.target.value)}
                  className="w-full px-4 py-3 bg-black/40 border border-white/10 rounded-2xl text-white text-sm font-mono focus:outline-none focus:border-[#14D8C8]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                  Batch Name
                </label>
                <input
                  type="text"
                  value={card.batchName}
                  onChange={(e) => handleFieldChange('batchName', e.target.value)}
                  className="w-full px-4 py-3 bg-black/40 border border-white/10 rounded-2xl text-white text-sm focus:outline-none focus:border-[#14D8C8]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                  Business Name
                </label>
                <input
                  type="text"
                  value={card.businessName}
                  onChange={(e) => handleFieldChange('businessName', e.target.value)}
                  required
                  className="w-full px-4 py-3 bg-black/40 border border-white/10 rounded-2xl text-white text-sm focus:outline-none focus:border-[#14D8C8]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                Tagline
              </label>
              <input
                type="text"
                value={card.tagline}
                onChange={(e) => handleFieldChange('tagline', e.target.value)}
                className="w-full px-4 py-3 bg-black/40 border border-white/10 rounded-2xl text-white text-sm focus:outline-none focus:border-[#14D8C8]"
                placeholder="e.g. Specialty Coffee & Pastries"
              />
            </div>

            {/* Logo Upload */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                Business Logo Image
              </label>
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-2xl bg-black/40 border border-white/10 flex items-center justify-center overflow-hidden shrink-0">
                  {card.logo ? (
                    <img src={card.logo} alt="" className="w-full h-full object-cover" />
                  ) : (
                    <ImageIcon className="w-6 h-6 text-slate-500" />
                  )}
                </div>
                <div className="flex-1">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleLogoUpload}
                    className="w-full text-xs text-slate-400 file:mr-4 file:py-2.5 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-bold file:bg-[#14D8C8]/20 file:text-[#14D8C8] hover:file:bg-[#14D8C8]/30 cursor-pointer"
                  />
                  <p className="text-xs text-slate-500 mt-1">Upload brand logo or avatar image.</p>
                </div>
              </div>
            </div>
          </div>

          {/* Contact Details (Used for vCard and Call/SMS/Email) */}
          <div className="bg-[#0B1F3A]/50 border border-white/10 rounded-3xl p-6 backdrop-blur-xl space-y-5">
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-sky-400" /> Contact Details (vCard & Direct Actions)
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                  Contact Person Name
                </label>
                <input
                  type="text"
                  value={card.contact.name}
                  onChange={(e) => handleContactChange('name', e.target.value)}
                  className="w-full px-4 py-3 bg-black/40 border border-white/10 rounded-2xl text-white text-sm focus:outline-none focus:border-[#14D8C8]"
                  placeholder="e.g. John Doe"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                  Phone Number
                </label>
                <input
                  type="text"
                  value={card.contact.phone}
                  onChange={(e) => handleContactChange('phone', e.target.value)}
                  className="w-full px-4 py-3 bg-black/40 border border-white/10 rounded-2xl text-white text-sm focus:outline-none focus:border-[#14D8C8]"
                  placeholder="e.g. +15550192834"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                  Email Address
                </label>
                <input
                  type="email"
                  value={card.contact.email}
                  onChange={(e) => handleContactChange('email', e.target.value)}
                  className="w-full px-4 py-3 bg-black/40 border border-white/10 rounded-2xl text-white text-sm focus:outline-none focus:border-[#14D8C8]"
                  placeholder="hello@example.com"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                  Website URL
                </label>
                <input
                  type="text"
                  value={card.contact.website}
                  onChange={(e) => handleContactChange('website', e.target.value)}
                  className="w-full px-4 py-3 bg-black/40 border border-white/10 rounded-2xl text-white text-sm focus:outline-none focus:border-[#14D8C8]"
                  placeholder="https://example.com"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                Physical Address
              </label>
              <input
                type="text"
                value={card.contact.address}
                onChange={(e) => handleContactChange('address', e.target.value)}
                className="w-full px-4 py-3 bg-black/40 border border-white/10 rounded-2xl text-white text-sm focus:outline-none focus:border-[#14D8C8]"
                placeholder="742 Evergreen Terrace, Suite 4"
              />
            </div>
          </div>

          {/* Links Manager (Max 10) */}
          <div className="bg-[#0B1F3A]/50 border border-white/10 rounded-3xl p-6 backdrop-blur-xl space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold text-white flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-purple-400" /> Links Manager ({card.links.length}/10)
                </h2>
                <p className="text-xs text-slate-400 mt-0.5">Maximum 10 links allowed per smart card.</p>
              </div>

              {card.links.length < 10 && (
                <div className="flex items-center gap-2">
                  <select
                    onChange={(e) => {
                      if (e.target.value) {
                        handleAddLink(e.target.value as LinkType);
                        e.target.value = '';
                      }
                    }}
                    defaultValue=""
                    className="px-3.5 py-2.5 bg-[#14D8C8] text-black text-xs font-bold rounded-xl hover:bg-[#14D8C8]/90 transition-all cursor-pointer"
                  >
                    <option value="" disabled>
                      + Add Link Type...
                    </option>
                    {ALL_LINK_TYPES.map((t) => (
                      <option key={t} value={t}>
                        {LINK_TYPE_LABELS[t].label}
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>

            <div className="space-y-4">
              {card.links.length === 0 ? (
                <div className="p-8 text-center text-slate-400 border border-dashed border-white/10 rounded-2xl">
                  No links added yet. Use the dropdown above to add your first link.
                </div>
              ) : (
                card.links.map((link, index) => {
                  const IconComp = getLinkIcon(link.type);
                  const meta = LINK_TYPE_LABELS[link.type] || LINK_TYPE_LABELS.custom;
                  return (
                    <div
                      key={link.id}
                      className="p-4 rounded-2xl bg-black/40 border border-white/10 space-y-3 relative group"
                    >
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-3 flex-1">
                          <div className="w-9 h-9 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-[#14D8C8] shrink-0">
                            <IconComp className="w-4 h-4" />
                          </div>
                          <div className="flex-1">
                            <input
                              type="text"
                              value={link.label}
                              onChange={(e) => handleUpdateLink(link.id, { label: e.target.value })}
                              className="w-full bg-transparent border-b border-white/20 pb-1 text-sm font-bold text-white focus:outline-none focus:border-[#14D8C8]"
                              placeholder="Link Label"
                            />
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <span className="text-xs font-mono px-2 py-0.5 rounded bg-purple-500/20 text-purple-300">
                            {link.clicks || 0} clicks
                          </span>

                          <label className="relative inline-flex items-center cursor-pointer">
                            <input
                              type="checkbox"
                              checked={link.enabled}
                              onChange={(e) => handleUpdateLink(link.id, { enabled: e.target.checked })}
                              className="sr-only peer"
                            />
                            <div className="w-9 h-5 bg-white/10 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-[#14D8C8]"></div>
                          </label>

                          <div className="flex flex-col gap-0.5">
                            <button
                              type="button"
                              disabled={index === 0}
                              onClick={() => handleMoveLink(index, 'up')}
                              className="p-1 rounded bg-white/5 hover:bg-white/10 disabled:opacity-30 text-slate-300"
                            >
                              <ChevronUp className="w-3 h-3" />
                            </button>
                            <button
                              type="button"
                              disabled={index === card.links.length - 1}
                              onClick={() => handleMoveLink(index, 'down')}
                              className="p-1 rounded bg-white/5 hover:bg-white/10 disabled:opacity-30 text-slate-300"
                            >
                              <ChevronDown className="w-3 h-3" />
                            </button>
                          </div>

                          <button
                            type="button"
                            onClick={() => handleDeleteLink(link.id)}
                            className="p-2 rounded-xl bg-rose-500/10 text-rose-400 hover:bg-rose-500/20 transition-all"
                            title="Delete Link"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                      {link.type !== 'save_contact' && (
                        <div>
                          <input
                            type="text"
                            value={link.value}
                            onChange={(e) => handleUpdateLink(link.id, { value: e.target.value })}
                            placeholder={meta.placeholder}
                            className="w-full px-3 py-2 bg-black/60 border border-white/10 rounded-xl text-white text-xs font-mono focus:outline-none focus:border-[#14D8C8]"
                          />
                          <p className="text-[11px] text-slate-500 mt-1">{meta.hint}</p>
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </form>

        {/* Live Mobile Preview on Right */}
        <div className="lg:col-span-5 sticky top-24 space-y-6">
          <div className="bg-[#0B1F3A]/80 border border-white/10 rounded-3xl p-6 backdrop-blur-xl shadow-2xl">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#14D8C8]">
                <Smartphone className="w-4 h-4" /> Live Mobile Preview
              </div>
              <div className="flex items-center gap-1.5 font-mono text-xs">
                <span className="text-[#14D8C8]">{card.id}</span>
                <span className="text-purple-300 bg-purple-500/20 px-1.5 py-0.5 rounded">{card.serialNumber}</span>
              </div>
            </div>

            {/* Mobile Phone Mockup Frame */}
            <div className="w-full max-w-[320px] mx-auto bg-black border-4 border-slate-800 rounded-[40px] p-4 shadow-2xl relative overflow-hidden min-h-[580px] flex flex-col justify-between">
              {/* Phone Speaker Notch */}
              <div className="absolute top-2 left-1/2 -translate-x-1/2 w-28 h-4 bg-slate-800 rounded-full z-20 flex items-center justify-center">
                <div className="w-12 h-1 bg-slate-700 rounded-full" />
              </div>

              {/* Public Card Content Simulation */}
              <div className="mt-6 flex-1 overflow-y-auto space-y-4 px-1 py-2 scrollbar-none">
                <div className="text-center space-y-2">
                  <div className="w-20 h-20 rounded-full bg-gradient-to-br from-[#14D8C8] to-[#0B1F3A] p-0.5 mx-auto shadow-lg shadow-[#14D8C8]/25">
                    <div className="w-full h-full rounded-full bg-black overflow-hidden flex items-center justify-center">
                      {card.logo ? (
                        <img src={card.logo} alt="" className="w-full h-full object-cover" />
                      ) : (
                        <span className="font-black text-2xl text-[#14D8C8]">
                          {card.businessName.charAt(0)}
                        </span>
                      )}
                    </div>
                  </div>

                  <div>
                    <h3 className="font-bold text-white text-base">{card.businessName || 'Business Name'}</h3>
                    <p className="text-xs text-[#14D8C8] font-medium">{card.tagline || 'Tagline goes here'}</p>
                  </div>
                </div>

                <div className="space-y-2.5 pt-2">
                  {card.links
                    .filter((l) => l.enabled)
                    .map((link) => {
                      const IconComp = getLinkIcon(link.type);
                      return (
                        <div
                          key={link.id}
                          className="w-full py-3 px-4 rounded-2xl bg-white/10 hover:bg-white/15 border border-white/10 flex items-center justify-between text-white text-xs font-medium shadow-sm transition-all"
                        >
                          <div className="flex items-center gap-3">
                            <div className="w-7 h-7 rounded-lg bg-[#14D8C8]/20 text-[#14D8C8] flex items-center justify-center">
                              <IconComp className="w-3.5 h-3.5" />
                            </div>
                            <span className="truncate max-w-[160px]">{link.label}</span>
                          </div>
                          <span className="text-[#14D8C8] text-[10px]">Tap</span>
                        </div>
                      );
                    })}
                </div>
              </div>

              {/* Footer */}
              <div className="pt-4 border-t border-white/10 text-center">
                <p className="text-[10px] text-slate-500 font-medium">Powered by TaptoZervexo</p>
                <div className="mt-2 text-[11px] text-sky-400 font-mono">
                  👆 {card.tapCount.toLocaleString()} taps
                </div>
              </div>
            </div>

            {/* Quick QR Download Box */}
            <div className="mt-6 pt-6 border-t border-white/10 flex items-center justify-between">
              <div className="flex items-center gap-3">
                {qrDataUrl && <img src={qrDataUrl} alt="QR" className="w-14 h-14 rounded-xl bg-white p-1 object-contain" />}
                <div>
                  <div className="text-xs font-bold text-white">Card QR Code</div>
                  <div className="text-[11px] text-[#14D8C8] font-mono">{card.id} ({card.serialNumber})</div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  const link = document.createElement('a');
                  link.href = qrDataUrl;
                  link.download = `QR_${card.id}_${card.serialNumber}.png`;
                  link.click();
                }}
                className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold text-[#14D8C8] flex items-center gap-1.5"
              >
                <QrCode className="w-4 h-4" /> Download
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
