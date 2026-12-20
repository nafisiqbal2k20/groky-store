import React from 'react';
import { MessageCircle, Wrench, Sparkles, ArrowUpRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useSettings } from '../../contexts/SettingsContext';
import { useToast } from '../../contexts/ToastContext';
import { buildWhatsAppUrl } from '../../lib/whatsapp';
import { Button } from '../ui/GlassPrimitives';

interface WhatsAppOrderActionsProps {
  projectName: string;
  categoryName: string;
  projectUrl?: string;
  layout?: 'row' | 'column';
  onActionTriggered?: () => void;
}

export function WhatsAppOrderActions({
  projectName,
  categoryName,
  projectUrl,
  layout = 'column',
  onActionTriggered,
}: WhatsAppOrderActionsProps) {
  const { settings } = useSettings();
  const { toast } = useToast();
  const navigate = useNavigate();

  const handleOrder = (orderType: 'custom_build' | 'customize_existing') => {
    const waUrl = buildWhatsAppUrl({
      whatsappNumber: settings.whatsappNumber,
      orderType,
      projectName,
      categoryName,
      projectUrl,
    });

    if (!waUrl) {
      toast({
        title: 'WhatsApp line not configured yet',
        description: 'Redirecting you to our contact page so you can reach GROKY directly.',
        variant: 'info',
      });
      onActionTriggered?.();
      navigate('/contact');
      return;
    }

    onActionTriggered?.();
    const link = document.createElement('a');
    link.href = waUrl;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  return (
    <div
      className={
        layout === 'row'
          ? 'flex flex-col gap-3 sm:flex-row sm:items-center'
          : 'flex flex-col gap-3'
      }
    >
      <Button
        type="button"
        variant="primary"
        size="lg"
        onClick={() => handleOrder('custom_build')}
        className="w-full justify-between"
      >
        <span className="inline-flex items-center gap-2">
          <Sparkles className="h-4 w-4" />
          <span>Build Similar Project</span>
        </span>
        <ArrowUpRight className="h-4 w-4" />
      </Button>

      <Button
        type="button"
        variant="secondary"
        size="lg"
        onClick={() => handleOrder('customize_existing')}
        className="w-full justify-between"
      >
        <span className="inline-flex items-center gap-2">
          <Wrench className="h-4 w-4" />
          <span>Customize This Project</span>
        </span>
        <MessageCircle className="h-4 w-4" />
      </Button>
    </div>
  );
}
