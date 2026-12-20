import React, { useState } from 'react';
import { Mail, MessageCircle, ArrowUpRight, Globe } from 'lucide-react';
import { useSettings } from '../../contexts/SettingsContext';
import { useToast } from '../../contexts/ToastContext';
import { buildWhatsAppUrl } from '../../lib/whatsapp';
import { PublicLayout } from '../../components/public/PublicLayout';
import { SeoHead } from '../../components/common/SeoHead';
import { BrandLogo } from '../../components/common/BrandLogo';
import {
  Button,
  Input,
  Select,
  Textarea,
} from '../../components/ui/GlassPrimitives';

export function ContactPage() {
  const { settings } = useSettings();
  const { toast } = useToast();
  const [senderName, setSenderName] = useState('');
  const [area, setArea] = useState('Web Development');
  const [brief, setBrief] = useState('');

  const handleSubmitWhatsApp = (e: React.FormEvent) => {
    e.preventDefault();
    if (!senderName.trim() || !brief.trim()) {
      toast({
        title: 'Please complete your name and project brief',
        variant: 'error',
      });
      return;
    }

    const waUrl = buildWhatsAppUrl({
      whatsappNumber: settings.whatsappNumber,
      orderType: 'general',
      senderName,
      categoryName: area,
      customNote: brief,
    });

    if (!waUrl) {
      if (settings.email) {
        const subject = encodeURIComponent(`GROKY Project Inquiry — ${area}`);
        const body = encodeURIComponent(
          `Name: ${senderName}\nArea: ${area}\n\nProject Brief:\n${brief}`
        );
        window.location.href = `mailto:${settings.email}?subject=${subject}&body=${body}`;
        toast({
          title: 'Opening email client',
          description: 'WhatsApp number is not configured yet, so we prepared an email draft.',
          variant: 'info',
        });
      } else {
        toast({
          title: 'Contact channel not configured',
          description: 'Admin must configure a WhatsApp number or email in Store Settings.',
          variant: 'error',
        });
      }
      return;
    }

    const link = document.createElement('a');
    link.href = waUrl;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  const activeSocials = Object.entries(settings.socialLinks || {}).filter(
    ([, url]) => typeof url === 'string' && url.trim().length > 0
  );

  return (
    <PublicLayout>
      <SeoHead
        title="Contact GROKY — Start a Custom Project"
        description="Connect with the GROKY team directly via WhatsApp or email to discuss custom development or project customization."
        canonicalPath="/contact"
      />

      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-xs font-medium tracking-[0.18em] text-zinc-400 uppercase">
            Start a Conversation
          </p>
          <h1 className="mt-3 font-display text-3xl font-bold tracking-tight text-white sm:text-5xl">
            Let&apos;s build something remarkable.
          </h1>
          <p className="mt-4 text-sm leading-relaxed text-zinc-400 sm:text-base">
            Share a concise outline of your goals below to launch a direct
            WhatsApp conversation with GROKY, or reach out via email.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* WhatsApp Inquiry Builder */}
          <form
            onSubmit={handleSubmitWhatsApp}
            className="rounded-2xl border border-white/[0.12] bg-white/[0.04] p-6 backdrop-blur-xl sm:p-8 lg:col-span-7"
          >
            <h2 className="font-display text-xl font-semibold text-white">
              Project Brief Builder
            </h2>
            <p className="mt-1.5 text-xs text-zinc-400">
              Your brief is formatted directly into a WhatsApp message for rapid response.
            </p>

            <div className="mt-6 space-y-5">
              <div>
                <label
                  htmlFor="contact-name"
                  className="mb-2 block text-xs font-medium text-zinc-300"
                >
                  Your Name
                </label>
                <Input
                  id="contact-name"
                  value={senderName}
                  onChange={(e) => setSenderName(e.target.value)}
                  placeholder="Alex Morgan"
                  required
                />
              </div>

              <div>
                <label
                  htmlFor="contact-area"
                  className="mb-2 block text-xs font-medium text-zinc-300"
                >
                  Primary Discipline
                </label>
                <Select
                  id="contact-area"
                  value={area}
                  onChange={(e) => setArea(e.target.value)}
                >
                  <option value="Web Development">Web Development</option>
                  <option value="UI/UX Design">UI/UX Design</option>
                  <option value="Branding">Branding &amp; Identity</option>
                  <option value="Mobile App">Mobile App</option>
                  <option value="AI Solutions">AI Solutions &amp; Automation</option>
                  <option value="Project Customization">Existing Project Customization</option>
                </Select>
              </div>

              <div>
                <label
                  htmlFor="contact-brief"
                  className="mb-2 block text-xs font-medium text-zinc-300"
                >
                  Project Requirements &amp; Timeline
                </label>
                <Textarea
                  id="contact-brief"
                  value={brief}
                  onChange={(e) => setBrief(e.target.value)}
                  placeholder="Tell us about your brand, desired features, reference projects, and target launch window..."
                  rows={5}
                  required
                />
              </div>

              <Button type="submit" variant="primary" size="lg" className="w-full justify-between">
                <span className="inline-flex items-center gap-2">
                  <MessageCircle className="h-4 w-4" />
                  <span>Continue on WhatsApp</span>
                </span>
                <ArrowUpRight className="h-4 w-4" />
              </Button>
            </div>
          </form>

          {/* Direct Channels */}
          <div className="space-y-6 lg:col-span-5">
            <div className="rounded-2xl border border-white/[0.12] bg-white/[0.04] p-6 backdrop-blur-xl sm:p-8">
              <div className="mb-6 border-b border-white/[0.08] pb-5">
                <BrandLogo size="md" suffix="Desk" />
              </div>
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/12 bg-white/[0.04]">
                  <Mail className="h-4 w-4 text-white" />
                </span>
                <div>
                  <p className="text-xs font-medium text-zinc-400">Store Email</p>
                  <a
                    href={`mailto:${settings.email}`}
                    className="text-sm font-semibold text-white hover:underline"
                  >
                    {settings.email}
                  </a>
                </div>
              </div>

              <div className="mt-6 border-t border-white/[0.08] pt-6">
                <p className="text-xs font-medium text-zinc-400">WhatsApp Desk</p>
                <p className="mt-1 font-mono-tabular text-sm text-white">
                  {settings.whatsappNumber
                    ? `+${settings.whatsappNumber.replace(/[^\d]/g, '')}`
                    : 'Configure in Admin Settings'}
                </p>
              </div>
            </div>

            {activeSocials.length > 0 && (
              <div className="rounded-2xl border border-white/[0.12] bg-white/[0.04] p-6 backdrop-blur-xl sm:p-8">
                <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-zinc-400">
                  <Globe className="h-3.5 w-3.5" />
                  <span>Social Channels</span>
                </div>
                <div className="mt-4 grid grid-cols-2 gap-3">
                  {activeSocials.map(([platform, url]) => (
                    <a
                      key={platform}
                      href={url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 text-xs font-medium capitalize text-zinc-200 transition-colors hover:border-white/25 hover:text-white"
                    >
                      <span>{platform}</span>
                      <ArrowUpRight className="h-3.5 w-3.5 text-zinc-400" />
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </PublicLayout>
  );
}
