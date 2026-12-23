import { LinkType, CardLink, ContactInfo } from '../types/card';
import {
  Instagram,
  Facebook,
  Youtube,
  MessageSquare,
  UserCheck,
  Globe,
  Send,
  Star,
  CreditCard,
  Mail,
  Link as LinkIcon,
} from 'lucide-react';
import React from 'react';

export function getLinkIcon(type: LinkType): React.ComponentType<{ className?: string }> {
  switch (type) {
    case 'instagram':
      return Instagram;
    case 'facebook':
      return Facebook;
    case 'youtube':
      return Youtube;
    case 'whatsapp':
      return MessageSquare;
    case 'save_contact':
      return UserCheck;
    case 'website':
      return Globe;
    case 'sms':
      return Send;
    case 'google_review':
      return Star;
    case 'payment_link':
      return CreditCard;
    case 'email':
      return Mail;
    case 'custom':
    default:
      return LinkIcon;
  }
}

export function formatLinkHref(link: CardLink, contact: ContactInfo): string {
  const val = link.value.trim();
  switch (link.type) {
    case 'instagram':
      if (val.startsWith('http')) return val;
      return `https://instagram.com/${val.replace('@', '')}`;
    case 'facebook':
      if (val.startsWith('http')) return val;
      return `https://facebook.com/${val}`;
    case 'youtube':
      if (val.startsWith('http')) return val;
      return `https://youtube.com/${val}`;
    case 'whatsapp': {
      // format: phone|message
      const parts = val.split('|');
      const phone = parts[0] ? parts[0].replace(/[^0-9+]/g, '') : contact.phone.replace(/[^0-9+]/g, '');
      const msg = parts[1] ? encodeURIComponent(parts[1]) : '';
      return msg ? `https://wa.me/${phone}?text=${msg}` : `https://wa.me/${phone}`;
    }
    case 'save_contact':
      return '#vcard';
    case 'website':
    case 'google_review':
    case 'payment_link':
    case 'custom':
      if (val.startsWith('http://') || val.startsWith('https://')) return val;
      return val ? `https://${val}` : '#';
    case 'sms': {
      const parts = val.split('|');
      const phone = parts[0] ? parts[0] : contact.phone;
      const body = parts[1] ? `?body=${encodeURIComponent(parts[1])}` : '';
      return `sms:${phone}${body}`;
    }
    case 'email':
      return `mailto:${val || contact.email}`;
    default:
      return val;
  }
}

export const LINK_TYPE_LABELS: Record<LinkType, { label: string; placeholder: string; hint: string }> = {
  instagram: { label: 'Instagram', placeholder: 'username (e.g. zervexo)', hint: 'Enter Instagram username or profile URL' },
  facebook: { label: 'Facebook', placeholder: 'facebook.com/yourpage', hint: 'Enter Facebook page URL or username' },
  youtube: { label: 'YouTube', placeholder: '@channel or channel URL', hint: 'Enter YouTube channel handle or link' },
  whatsapp: { label: 'WhatsApp Chat', placeholder: '+15550192834 | Optional prefilled message', hint: 'Phone number and optional message separated by |' },
  save_contact: { label: 'Save Contact (vCard)', placeholder: 'Uses business contact info automatically', hint: 'Generates and downloads a .vcf contact file instantly' },
  website: { label: 'Official Website', placeholder: 'https://yourwebsite.com', hint: 'Your primary website or landing page URL' },
  sms: { label: 'SMS Text Message', placeholder: '+15550192834 | Optional message', hint: 'Opens default SMS app with prefilled text' },
  google_review: { label: 'Google Review Link', placeholder: 'https://g.page/r/...', hint: 'Direct link to your Google business review page' },
  payment_link: { label: 'Payment Link / UPI', placeholder: 'https://pay.example.com/...', hint: 'Stripe, PayPal, UPI or payment gateway link' },
  email: { label: 'Email Address', placeholder: 'hello@example.com', hint: 'Opens email client with mailto:' },
  custom: { label: 'Custom Link', placeholder: 'https://custom-link.com', hint: 'Any custom web link or resource' },
};
