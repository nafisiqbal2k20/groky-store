import type { WhatsAppOrderType } from '../types';
import { sanitizeWhatsappDigits } from './utils';

interface WhatsAppPayloadParams {
  whatsappNumber: string;
  orderType: WhatsAppOrderType;
  projectName?: string;
  categoryName?: string;
  projectUrl?: string;
  customNote?: string;
  senderName?: string;
}

export function buildWhatsAppMessage({
  orderType,
  projectName = '',
  categoryName = 'Digital Solution',
  projectUrl = '',
  customNote = '',
  senderName = '',
}: Omit<WhatsAppPayloadParams, 'whatsappNumber'>): string {
  const resolvedUrl =
    projectUrl || (typeof window !== 'undefined' ? window.location.href : '');

  if (orderType === 'custom_build') {
    return [
      'Hello GROKY Team!',
      '',
      'I am interested in developing a custom project similar to your portfolio.',
      '',
      `Reference Project: ${projectName}`,
      '',
      `Category: ${categoryName}`,
      '',
      `Project Link: ${resolvedUrl}`,
      '',
      'I want to discuss my custom requirements, features and pricing.',
      '',
      'Please contact me.',
      '',
      'Thank you!',
    ].join('\n');
  }

  if (orderType === 'customize_existing') {
    return [
      'Hello GROKY Team!',
      '',
      'I am interested in customizing an existing GROKY project.',
      '',
      `Project Name: ${projectName}`,
      '',
      `Category: ${categoryName}`,
      '',
      `Project Link: ${resolvedUrl}`,
      '',
      'I would like to know the customization options and pricing.',
      '',
      'Please contact me.',
      '',
      'Thank you!',
    ].join('\n');
  }

  const lines = [
    'Hello GROKY Team!',
    '',
    'I would like to start a new digital project with GROKY.',
  ];
  if (senderName.trim()) {
    lines.push('', `Name: ${senderName.trim()}`);
  }
  if (categoryName.trim()) {
    lines.push('', `Interested Area: ${categoryName.trim()}`);
  }
  if (customNote.trim()) {
    lines.push('', `Project Brief: ${customNote.trim()}`);
  }
  lines.push('', 'Please let me know your availability to discuss scope and pricing.');
  return lines.join('\n');
}

export function buildWhatsAppUrl(params: WhatsAppPayloadParams): string | null {
  const digits = sanitizeWhatsappDigits(params.whatsappNumber);
  if (!digits) return null;
  const message = buildWhatsAppMessage(params);
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}
