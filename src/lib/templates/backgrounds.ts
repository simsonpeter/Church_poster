import type { BackgroundAsset } from '@/types';

/** CSS gradient / solid backgrounds used as canvas fills (no external assets required). */
export const GRADIENT_BACKGROUNDS = [
  {
    id: 'navy-gold',
    name: 'Navy & Gold',
    value: 'linear-gradient(160deg, #0B1F3A 0%, #163836 50%, #1a2f1f 100%)',
    solid: '#0B1F3A',
    tags: ['classic', 'worship'],
  },
  {
    id: 'dawn-hope',
    name: 'Dawn Hope',
    value: 'linear-gradient(180deg, #1e3a5f 0%, #c4784a 55%, #f2d5a8 100%)',
    solid: '#1e3a5f',
    tags: ['sunrise', 'hope'],
  },
  {
    id: 'deep-worship',
    name: 'Deep Worship',
    value: 'linear-gradient(145deg, #0a1628 0%, #1a2744 40%, #2c1810 100%)',
    solid: '#0a1628',
    tags: ['evening', 'prayer'],
  },
  {
    id: 'christmas-night',
    name: 'Christmas Night',
    value: 'linear-gradient(180deg, #0c1a2e 0%, #1a3a2a 60%, #3d1f1f 100%)',
    solid: '#0c1a2e',
    tags: ['christmas', 'festive'],
  },
  {
    id: 'easter-light',
    name: 'Easter Light',
    value: 'linear-gradient(160deg, #f7f0e4 0%, #e8d5b5 40%, #c9a86c 100%)',
    solid: '#f7f0e4',
    tags: ['easter', 'light'],
  },
  {
    id: 'youth-energy',
    name: 'Youth Energy',
    value: 'linear-gradient(135deg, #0f2744 0%, #1b4d6e 50%, #0d7377 100%)',
    solid: '#0f2744',
    tags: ['youth', 'modern'],
  },
  {
    id: 'soft-fellowship',
    name: 'Soft Fellowship',
    value: 'linear-gradient(180deg, #2a1f2e 0%, #4a3040 50%, #6b4a4a 100%)',
    solid: '#2a1f2e',
    tags: ['fellowship', 'warm'],
  },
  {
    id: 'revival-fire',
    name: 'Revival Fire',
    value: 'linear-gradient(180deg, #1a0a0a 0%, #4a1810 40%, #8b3a1a 100%)',
    solid: '#1a0a0a',
    tags: ['revival', 'gospel'],
  },
  {
    id: 'pure-white',
    name: 'Pure Light',
    value: '#f8f5f0',
    solid: '#f8f5f0',
    tags: ['minimal', 'clean'],
  },
  {
    id: 'royal-blue',
    name: 'Royal Blue',
    value: 'linear-gradient(160deg, #0a1628 0%, #122d5a 100%)',
    solid: '#0a1628',
    tags: ['anniversary', 'formal'],
  },
] as const;

export const BUILTIN_BACKGROUNDS: BackgroundAsset[] = GRADIENT_BACKGROUNDS.map((bg) => ({
  id: bg.id,
  name: bg.name,
  category: bg.tags[0] ?? 'general',
  url: bg.solid,
  thumbnail_url: bg.solid,
  tags: [...bg.tags],
  is_active: true,
  created_at: new Date().toISOString(),
}));

export function getBackgroundById(id: string) {
  return GRADIENT_BACKGROUNDS.find((b) => b.id === id);
}
