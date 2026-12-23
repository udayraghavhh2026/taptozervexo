import { ContactInfo } from '../types/card';

export function downloadVCard(contact: ContactInfo, businessName: string): void {
  const vcardData = [
    'BEGIN:VCARD',
    'VERSION:3.0',
    `FN:${contact.name || businessName}`,
    `ORG:${businessName}`,
    `TEL;TYPE=WORK,VOICE:${contact.phone}`,
    `EMAIL;TYPE=PREF,INTERNET:${contact.email}`,
    `URL:${contact.website}`,
    `ADR;TYPE=WORK:;;${contact.address};;;;`,
    'END:VCARD',
  ].join('\r\n');

  const blob = new Blob([vcardData], { type: 'text/vcard;charset=utf-8' });
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', `${(businessName || 'contact').toLowerCase().replace(/[^a-z0-9]/g, '_')}.vcf`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.URL.revokeObjectURL(url);
}
