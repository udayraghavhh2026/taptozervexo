export type CardStatus = 'not_setup' | 'active' | 'inactive';

export type PrintStatus = 'not_printed' | 'printed' | 'sold';

export type LinkType =
  | 'instagram'
  | 'facebook'
  | 'youtube'
  | 'whatsapp'
  | 'save_contact'
  | 'website'
  | 'sms'
  | 'google_review'
  | 'payment_link'
  | 'email'
  | 'custom';

export interface CardLink {
  id: string;
  type: LinkType;
  label: string;
  value: string;
  enabled: boolean;
  order: number;
  clicks: number;
}

export interface ContactInfo {
  name: string;
  phone: string;
  email: string;
  website: string;
  address: string;
}

export interface Card {
  id: string; // 8 characters uppercase/digits
  serialNumber: string; // e.g. #001, #002 inside batch
  printStatus: PrintStatus;
  batchName: string;
  createdAt: string; // ISO string
  status: CardStatus;
  businessName: string;
  tagline: string;
  logo: string; // data URL or image URL
  contact: ContactInfo;
  links: CardLink[];
  tapCount: number;
}

export interface AppSettings {
  baseUrl: string;
  brandLogo: string;
  accentColor: string;
  appName: string;
  adminEmail: string;
  adminPassword: string;
}
