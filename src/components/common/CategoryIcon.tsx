import {
  Code2,
  Layers,
  Palette,
  Smartphone,
  TrendingUp,
  Cpu,
  Globe,
  ShoppingBag,
  Terminal,
  Box,
  Compass,
  Sparkles,
} from 'lucide-react';

export const CATEGORY_ICON_OPTIONS = [
  { name: 'Code2', label: 'Code' },
  { name: 'Layers', label: 'Design' },
  { name: 'Palette', label: 'Branding' },
  { name: 'Smartphone', label: 'Mobile' },
  { name: 'TrendingUp', label: 'Growth' },
  { name: 'Cpu', label: 'AI & Systems' },
  { name: 'Globe', label: 'Web' },
  { name: 'ShoppingBag', label: 'Commerce' },
  { name: 'Terminal', label: 'Engineering' },
  { name: 'Box', label: 'Product' },
  { name: 'Compass', label: 'Strategy' },
  { name: 'Sparkles', label: 'Creative' },
] as const;

export function CategoryIcon({
  name,
  className = 'h-4 w-4',
}: {
  name?: string;
  className?: string;
}) {
  switch (name) {
    case 'Code2':
      return <Code2 className={className} />;
    case 'Palette':
      return <Palette className={className} />;
    case 'Smartphone':
      return <Smartphone className={className} />;
    case 'TrendingUp':
      return <TrendingUp className={className} />;
    case 'Cpu':
      return <Cpu className={className} />;
    case 'Globe':
      return <Globe className={className} />;
    case 'ShoppingBag':
      return <ShoppingBag className={className} />;
    case 'Terminal':
      return <Terminal className={className} />;
    case 'Box':
      return <Box className={className} />;
    case 'Compass':
      return <Compass className={className} />;
    case 'Sparkles':
      return <Sparkles className={className} />;
    case 'Layers':
    default:
      return <Layers className={className} />;
  }
}
