import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Save, MessageCircle, MonitorPlay } from 'lucide-react';
import type { SiteSettings } from '../../types';
import {
  DEFAULT_SITE_SETTINGS,
  getSiteSettings,
  updateSiteSettings,
} from '../../services/firestoreService';
import { useSettings } from '../../contexts/SettingsContext';
import { useToast } from '../../contexts/ToastContext';
import { getErrorMessage, sanitizeWhatsappDigits } from '../../lib/utils';
import { AdminLayout } from '../../components/admin/AdminLayout';
import { Button, ErrorBanner, Input, Skeleton } from '../../components/ui/GlassPrimitives';

export function AdminSettingsPage() {
  const { refreshSettings } = useSettings();
  const { toast } = useToast();

  const [form, setForm] = useState<SiteSettings>(DEFAULT_SITE_SETTINGS);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadSettings = async () => {
    setLoading(true);
    setError(null);
    try {
      const loaded = await getSiteSettings();
      setForm(loaded);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSettings();
  }, []);

  const handleSocialChange = (key: keyof SiteSettings['socialLinks'], value: string) => {
    setForm((prev) => ({
      ...prev,
      socialLinks: {
        ...prev.socialLinks,
        [key]: value,
      },
    }));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await updateSiteSettings(form);
      await refreshSettings();
      toast({
        title: 'Settings saved',
        description: 'WhatsApp number, homepage limit, and contact links are now live.',
        variant: 'success',
      });
    } catch (err) {
      toast({
        title: 'Unable to save settings',
        description: getErrorMessage(err),
        variant: 'error',
      });
    } finally {
      setSaving(false);
    }
  };

  const cleanWa = sanitizeWhatsappDigits(form.whatsappNumber);

  return (
    <AdminLayout
      title="Website Settings"
      subtitle="Manage WhatsApp order routing, homepage featured project limit, and social channels"
      actions={
        <Link to="/admin/stage">
          <Button type="button" variant="secondary" size="sm">
            <MonitorPlay className="h-3.5 w-3.5" />
            <span>Configure 3D Stage</span>
          </Button>
        </Link>
      }
    >
      {error ? (
        <ErrorBanner message={error} onRetry={loadSettings} />
      ) : loading ? (
        <div className="mx-auto max-w-3xl space-y-6">
          <Skeleton className="h-64 rounded-2xl" />
          <Skeleton className="h-64 rounded-2xl" />
        </div>
      ) : (
        <form onSubmit={handleSave} className="mx-auto max-w-3xl space-y-8">
          {/* Core Conversion & Catalog Settings */}
          <section className="rounded-2xl border border-white/[0.12] bg-white/[0.04] p-6 space-y-5">
            <h2 className="font-display text-base font-semibold text-white">
              Conversion &amp; Catalog Configuration
            </h2>

            <div>
              <label className="mb-2 block text-xs font-medium text-zinc-300">
                WhatsApp Number (with country code, e.g. 15551234567)
              </label>
              <Input
                value={form.whatsappNumber}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, whatsappNumber: e.target.value }))
                }
                placeholder="15551234567"
              />
              {cleanWa && (
                <p className="mt-2 inline-flex items-center gap-1.5 font-mono-tabular text-xs text-zinc-400">
                  <MessageCircle className="h-3.5 w-3.5" />
                  <span>Orders route to: https://wa.me/{cleanWa}</span>
                </p>
              )}
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div>
                <label className="mb-2 block text-xs font-medium text-zinc-300">
                  Homepage Featured Project Limit
                </label>
                <Input
                  type="number"
                  min={1}
                  max={24}
                  value={form.homepageProjectLimit}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      homepageProjectLimit: Number(e.target.value) || 6,
                    }))
                  }
                />
              </div>

              <div>
                <label className="mb-2 block text-xs font-medium text-zinc-300">
                  Contact Email
                </label>
                <Input
                  type="email"
                  value={form.email}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, email: e.target.value }))
                  }
                  placeholder="hello@groky.studio"
                  required
                />
              </div>
            </div>
          </section>

          {/* Social Links */}
          <section className="rounded-2xl border border-white/[0.12] bg-white/[0.04] p-6 space-y-5">
            <h2 className="font-display text-base font-semibold text-white">
              Social &amp; Portfolio Links
            </h2>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              {(
                [
                  ['facebook', 'Facebook URL'],
                  ['instagram', 'Instagram URL'],
                  ['linkedin', 'LinkedIn URL'],
                  ['youtube', 'YouTube URL'],
                  ['twitter', 'X / Twitter URL'],
                  ['github', 'GitHub URL'],
                  ['dribbble', 'Dribbble URL'],
                  ['behance', 'Behance URL'],
                ] as const
              ).map(([key, label]) => (
                <div key={key}>
                  <label className="mb-2 block text-xs font-medium text-zinc-300">
                    {label}
                  </label>
                  <Input
                    type="url"
                    value={form.socialLinks?.[key] || ''}
                    onChange={(e) => handleSocialChange(key, e.target.value)}
                    placeholder="https://..."
                  />
                </div>
              ))}
            </div>
          </section>

          <div className="flex justify-end">
            <Button type="submit" variant="primary" size="lg" disabled={saving}>
              <Save className="h-4 w-4" />
              <span>{saving ? 'Saving Settings...' : 'Save Settings'}</span>
            </Button>
          </div>
        </form>
      )}
    </AdminLayout>
  );
}
