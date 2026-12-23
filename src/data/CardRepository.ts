/**
 * TaptoZervexo Card Repository with Hybrid Supabase & Local Caching Support
 */

import { Card, AppSettings, CardStatus, PrintStatus, CardLink } from '../types/card';
import { supabase, isSupabaseConfigured } from '../services/supabase';

export interface CardRepository {
  listCards(): Card[];
  getCard(id: string): Card | null;
  createCards(batchName: string, count: number): Card[];
  updateCard(id: string, updates: Partial<Card>): Card;
  setCardStatus(id: string, status: CardStatus): Card;
  setPrintStatus(id: string, printStatus: PrintStatus): Card;
  incrementTap(id: string): void;
  incrementLinkClick(cardId: string, linkId: string): void;
  getSettings(): AppSettings;
  saveSettings(settings: Partial<AppSettings>): AppSettings;
  adminLogin(email: string, pass: string): boolean;
  adminLogout(): void;
  isAdminLoggedIn(): boolean;
  resetDemoData(): void;
}

const STORAGE_KEYS = {
  CARDS: 'zervexo_cards_v5',
  SETTINGS: 'zervexo_settings_v5',
  SESSION: 'zervexo_admin_session_v5',
};

const DEFAULT_SETTINGS: AppSettings = {
  baseUrl: 'https://taptozervexo.com',
  brandLogo: '/assets/aistudio/taptozervexo_logo_5dd183b4.jpeg',
  accentColor: '#14D8C8',
  appName: 'TaptoZervexo',
  adminEmail: 'admin@taptozervexo.com',
  adminPassword: 'admin',
};

const ID_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
export function generateCardId(): string {
  let result = '';
  for (let i = 0; i < 8; i++) {
    result += ID_CHARS.charAt(Math.floor(Math.random() * ID_CHARS.length));
  }
  return result;
}

const SEED_CARDS: Card[] = [
  {
    id: 'TAPZ777X',
    serialNumber: '#001',
    printStatus: 'printed',
    batchName: 'Batch-Official-2026',
    createdAt: new Date().toISOString(),
    status: 'active',
    businessName: 'TaptoZervexo Official',
    tagline: 'One Tap. Endless Possibilities. By UDAY & HRUDAY',
    logo: '/assets/aistudio/taptozervexo_logo_5dd183b4.jpeg',
    contact: {
      name: 'UDAY & HRUDAY',
      phone: '+15550192834',
      email: 'contact@taptozervexo.com',
      website: 'https://taptozervexo.com',
      address: 'TaptoZervexo Headquarters',
    },
    tapCount: 0,
    links: [
      { id: 'l1', type: 'website', label: 'Official Website', value: 'https://taptozervexo.com', enabled: true, order: 1, clicks: 0 },
      { id: 'l2', type: 'whatsapp', label: 'Contact on WhatsApp', value: '+15550192834|Hi! I would like to order TaptoZervexo smart cards.', enabled: true, order: 2, clicks: 0 },
      { id: 'l3', type: 'save_contact', label: 'Save Contact vCard', value: '', enabled: true, order: 3, clicks: 0 },
      { id: 'l4', type: 'instagram', label: 'Follow on Instagram', value: 'taptozervexo', enabled: true, order: 4, clicks: 0 },
      { id: 'l5', type: 'email', label: 'Inquiry Email', value: 'contact@taptozervexo.com', enabled: true, order: 5, clicks: 0 },
    ],
  },
  {
    id: 'ZER1111A',
    serialNumber: '#002',
    printStatus: 'not_printed',
    batchName: 'Batch-Initial-01',
    createdAt: new Date().toISOString(),
    status: 'not_setup',
    businessName: 'Unassigned Smart Card',
    tagline: 'Tap to configure profile',
    logo: '',
    contact: { name: '', phone: '', email: '', website: '', address: '' },
    tapCount: 0,
    links: [],
  },
  {
    id: 'ZER2222B',
    serialNumber: '#003',
    printStatus: 'not_printed',
    batchName: 'Batch-Initial-01',
    createdAt: new Date().toISOString(),
    status: 'not_setup',
    businessName: 'Unassigned Smart Card',
    tagline: 'Tap to configure profile',
    logo: '',
    contact: { name: '', phone: '', email: '', website: '', address: '' },
    tapCount: 0,
    links: [],
  },
];

export class SupabaseHybridRepository implements CardRepository {
  constructor() {
    // Sync on boot if supabase is configured
    if (isSupabaseConfigured()) {
      this.syncWithSupabase();
    }
  }

  private async syncWithSupabase() {
    try {
      if (!supabase) return;
      const { data: dbCards } = await supabase.from('cards').select('*');
      if (dbCards && dbCards.length > 0) {
        const mapped = dbCards.map((row: any) => ({
          id: row.id,
          serialNumber: row.serial_number,
          printStatus: row.print_status,
          batchName: row.batch_name,
          createdAt: row.created_at,
          status: row.status,
          businessName: row.business_name,
          tagline: row.tagline,
          logo: row.logo,
          contact: row.contact,
          links: row.links,
          tapCount: row.tap_count,
        }));
        localStorage.setItem(STORAGE_KEYS.CARDS, JSON.stringify(mapped));
      } else {
        // Seed Supabase if empty
        const initial = this.getLocalCards();
        for (const c of initial) {
          await supabase.from('cards').upsert({
            id: c.id,
            serial_number: c.serialNumber,
            print_status: c.printStatus,
            batch_name: c.batchName,
            created_at: c.createdAt,
            status: c.status,
            business_name: c.businessName,
            tagline: c.tagline,
            logo: c.logo,
            contact: c.contact,
            links: c.links,
            tap_count: c.tapCount,
          });
        }
      }

      const { data: dbSettings } = await supabase.from('settings').select('*').eq('id', 'main').single();
      if (dbSettings) {
        const settings: AppSettings = {
          baseUrl: dbSettings.base_url || DEFAULT_SETTINGS.baseUrl,
          brandLogo: dbSettings.brand_logo || DEFAULT_SETTINGS.brandLogo,
          accentColor: dbSettings.accent_color || DEFAULT_SETTINGS.accentColor,
          appName: dbSettings.app_name || DEFAULT_SETTINGS.appName,
          adminEmail: dbSettings.admin_email || DEFAULT_SETTINGS.adminEmail,
          adminPassword: dbSettings.admin_password || DEFAULT_SETTINGS.adminPassword,
        };
        localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
      }
    } catch (err) {
      console.error('Supabase sync background error:', err);
    }
  }

  private getLocalCards(): Card[] {
    const raw = localStorage.getItem(STORAGE_KEYS.CARDS);
    if (!raw) {
      localStorage.setItem(STORAGE_KEYS.CARDS, JSON.stringify(SEED_CARDS));
      return SEED_CARDS;
    }
    try {
      return JSON.parse(raw);
    } catch {
      return SEED_CARDS;
    }
  }

  private saveLocalCards(cards: Card[]): void {
    localStorage.setItem(STORAGE_KEYS.CARDS, JSON.stringify(cards));
  }

  listCards(): Card[] {
    return this.getLocalCards();
  }

  getCard(id: string): Card | null {
    const cards = this.getLocalCards();
    return cards.find((c) => c.id.toUpperCase() === id.toUpperCase()) || null;
  }

  createCards(batchName: string, count: number): Card[] {
    const cards = this.getLocalCards();
    const batch = batchName.trim() || `Batch-${new Date().toISOString().slice(0, 10)}`;

    const existingInBatch = cards.filter((c) => c.batchName === batch);
    let maxSerial = 0;
    existingInBatch.forEach((c) => {
      const num = parseInt(c.serialNumber.replace('#', ''), 10);
      if (!isNaN(num) && num > maxSerial) maxSerial = num;
    });

    const newCards: Card[] = [];
    const now = new Date().toISOString();

    for (let i = 0; i < count; i++) {
      let id = generateCardId();
      while (cards.some((c) => c.id === id) || newCards.some((c) => c.id === id)) {
        id = generateCardId();
      }

      const serialNum = maxSerial + i + 1;
      const serialNumber = `#${String(serialNum).padStart(3, '0')}`;

      const card: Card = {
        id,
        serialNumber,
        printStatus: 'not_printed',
        batchName: batch,
        createdAt: now,
        status: 'not_setup',
        businessName: 'New TaptoZervexo Card',
        tagline: 'Tap to set up your profile',
        logo: '',
        contact: { name: '', phone: '', email: '', website: '', address: '' },
        tapCount: 0,
        links: [
          { id: 'l1', type: 'website', label: 'My Website', value: 'https://example.com', enabled: true, order: 1, clicks: 0 },
          { id: 'l2', type: 'whatsapp', label: 'WhatsApp Chat', value: '', enabled: false, order: 2, clicks: 0 },
          { id: 'l3', type: 'save_contact', label: 'Save Contact', value: '', enabled: true, order: 3, clicks: 0 }
        ],
      };
      newCards.push(card);
    }

    const updated = [...newCards, ...cards];
    this.saveLocalCards(updated);

    const client = supabase;
    if (isSupabaseConfigured() && client) {
      newCards.forEach(async (c) => {
        await client.from('cards').upsert({
          id: c.id,
          serial_number: c.serialNumber,
          print_status: c.printStatus,
          batch_name: c.batchName,
          created_at: c.createdAt,
          status: c.status,
          business_name: c.businessName,
          tagline: c.tagline,
          logo: c.logo,
          contact: c.contact,
          links: c.links,
          tap_count: c.tapCount,
        });
      });
    }

    return newCards;
  }

  updateCard(id: string, updates: Partial<Card>): Card {
    const cards = this.getLocalCards();
    let updatedCard: Card | null = null;
    const nextCards: Card[] = cards.map((c) => {
      if (c.id.toUpperCase() === id.toUpperCase()) {
        let links = updates.links ? updates.links.slice(0, 10) : c.links;
        const merged: Card = { ...c, ...updates, links };
        updatedCard = merged;
        return merged;
      }
      return c;
    });

    if (!updatedCard) {
      throw new Error(`Card ${id} not found`);
    }

    this.saveLocalCards(nextCards);

    const client = supabase;
    if (isSupabaseConfigured() && client && updatedCard) {
      const c: Card = updatedCard;
      client.from('cards').update({
        serial_number: c.serialNumber,
        print_status: c.printStatus,
        batch_name: c.batchName,
        status: c.status,
        business_name: c.businessName,
        tagline: c.tagline,
        logo: c.logo,
        contact: c.contact,
        links: c.links,
        tap_count: c.tapCount,
      }).eq('id', c.id).then();
    }

    return updatedCard;
  }

  setCardStatus(id: string, status: CardStatus): Card {
    return this.updateCard(id, { status });
  }

  setPrintStatus(id: string, printStatus: PrintStatus): Card {
    return this.updateCard(id, { printStatus });
  }

  incrementTap(id: string): void {
    const card = this.getCard(id);
    if (card) {
      this.updateCard(id, { tapCount: card.tapCount + 1 });
    }
  }

  incrementLinkClick(cardId: string, linkId: string): void {
    const cards = this.getLocalCards();
    const nextCards = cards.map((c) => {
      if (c.id.toUpperCase() === cardId.toUpperCase()) {
        const links = c.links.map((l) => {
          if (l.id === linkId) {
            return { ...l, clicks: (l.clicks || 0) + 1 };
          }
          return l;
        });
        return { ...c, links };
      }
      return c;
    });
    this.saveLocalCards(nextCards);

    if (isSupabaseConfigured() && supabase) {
      const updated = nextCards.find((c) => c.id.toUpperCase() === cardId.toUpperCase());
      if (updated) {
        supabase.from('cards').update({ links: updated.links }).eq('id', updated.id).then();
      }
    }
  }

  getSettings(): AppSettings {
    const raw = localStorage.getItem(STORAGE_KEYS.SETTINGS);
    if (!raw) {
      localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(DEFAULT_SETTINGS));
      return DEFAULT_SETTINGS;
    }
    try {
      const parsed = JSON.parse(raw);
      const merged = { ...DEFAULT_SETTINGS, ...parsed };
      if (!merged.appName || merged.appName === 'TapWithZervexo') {
        merged.appName = 'TaptoZervexo';
      }
      return merged;
    } catch {
      return DEFAULT_SETTINGS;
    }
  }

  saveSettings(settings: Partial<AppSettings>): AppSettings {
    const current = this.getSettings();
    const updated = { ...current, ...settings };
    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(updated));

    if (isSupabaseConfigured() && supabase) {
      supabase.from('settings').upsert({
        id: 'main',
        base_url: updated.baseUrl,
        brand_logo: updated.brandLogo,
        accent_color: updated.accentColor,
        app_name: updated.appName,
        admin_email: updated.adminEmail,
        admin_password: updated.adminPassword,
      }).then();
    }

    return updated;
  }

  adminLogin(email: string, pass: string): boolean {
    const settings = this.getSettings();
    const targetEmail = settings.adminEmail || 'admin@taptozervexo.com';
    const targetPass = settings.adminPassword || 'admin';

    if (email.trim().toLowerCase() === targetEmail.toLowerCase() && pass === targetPass) {
      localStorage.setItem(STORAGE_KEYS.SESSION, 'true');
      return true;
    }
    return false;
  }

  adminLogout(): void {
    localStorage.removeItem(STORAGE_KEYS.SESSION);
  }

  isAdminLoggedIn(): boolean {
    return localStorage.getItem(STORAGE_KEYS.SESSION) === 'true';
  }

  resetDemoData(): void {
    localStorage.removeItem('zervexo_cards_v1');
    localStorage.removeItem('zervexo_cards_v2');
    localStorage.removeItem('zervexo_cards_v3');
    localStorage.removeItem('zervexo_settings_v1');
    localStorage.removeItem('zervexo_settings_v2');
    localStorage.removeItem('zervexo_settings_v3');
    localStorage.removeItem(STORAGE_KEYS.CARDS);
    localStorage.removeItem(STORAGE_KEYS.SETTINGS);
    localStorage.removeItem(STORAGE_KEYS.SESSION);
    this.getLocalCards();
    this.getSettings();
  }
}

export const cardRepo = new SupabaseHybridRepository();
