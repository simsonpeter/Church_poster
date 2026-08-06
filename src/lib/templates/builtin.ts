import type { PosterCanvas, PosterElement, Template, TemplateCategory } from '@/types';
import { nanoid } from 'nanoid';

function el(partial: Omit<PosterElement, 'id'> & { id?: string }): PosterElement {
  return { id: partial.id ?? nanoid(8), ...partial };
}

function makeCanvas(
  backgroundColor: string,
  elements: PosterElement[],
  width = 1080,
  height = 1350,
): PosterCanvas {
  return { width, height, backgroundColor, backgroundImage: null, elements };
}

const now = new Date().toISOString();

type Spec = {
  id: string;
  name: string;
  category: TemplateCategory;
  description: string;
  bg: string;
  title: string;
  subtitle: string;
  meta: string;
  verse: string;
  titleColor?: string;
  accent?: string;
};

function buildFromSpec(spec: Spec): Template {
  const titleColor = spec.titleColor ?? '#F5E6C8';
  const accent = spec.accent ?? '#C9A227';

  const canvas = makeCanvas(spec.bg, [
    el({
      type: 'rect',
      left: 60,
      top: 60,
      width: 960,
      height: 1230,
      fill: 'transparent',
      stroke: accent,
      strokeWidth: 2,
      opacity: 0.55,
      name: 'Frame',
      locked: false,
    }),
    el({
      type: 'text',
      left: 540,
      top: 180,
      text: spec.title,
      fontFamily: 'Playfair Display',
      fontSize: 72,
      fontWeight: 700,
      fill: titleColor,
      textAlign: 'center',
      opacity: 1,
      name: 'Title',
      shadow: { color: 'rgba(0,0,0,0.35)', blur: 12, offsetX: 0, offsetY: 4 },
    }),
    el({
      type: 'text',
      left: 540,
      top: 320,
      text: spec.subtitle,
      fontFamily: 'Source Sans 3',
      fontSize: 32,
      fontWeight: 400,
      fill: accent,
      textAlign: 'center',
      opacity: 0.95,
      name: 'Subtitle',
    }),
    el({
      type: 'rect',
      left: 390,
      top: 390,
      width: 300,
      height: 2,
      fill: accent,
      opacity: 0.8,
      name: 'Divider',
    }),
    el({
      type: 'text',
      left: 540,
      top: 480,
      text: spec.meta,
      fontFamily: 'Source Sans 3',
      fontSize: 28,
      fontWeight: 500,
      fill: '#FFFFFF',
      textAlign: 'center',
      opacity: 0.92,
      name: 'Details',
    }),
    el({
      type: 'text',
      left: 540,
      top: 980,
      text: spec.verse,
      fontFamily: 'Cormorant Garamond',
      fontSize: 26,
      fontWeight: 400,
      fontStyle: 'italic',
      fill: '#E8DCC8',
      textAlign: 'center',
      opacity: 0.9,
      name: 'Bible Verse',
    }),
    el({
      type: 'text',
      left: 540,
      top: 1180,
      text: 'Your Church Name',
      fontFamily: 'Montserrat',
      fontSize: 24,
      fontWeight: 600,
      fill: accent,
      textAlign: 'center',
      opacity: 1,
      name: 'Church Name',
    }),
  ]);

  return {
    id: spec.id,
    name: spec.name,
    category: spec.category,
    description: spec.description,
    thumbnail_url: spec.bg,
    canvas_json: canvas,
    languages: ['en', 'ta', 'nl'],
    is_active: true,
    created_at: now,
    updated_at: now,
  };
}

const SPECS: Spec[] = [
  {
    id: 'tpl-sunday-worship',
    name: 'Sunday Worship',
    category: 'sunday-worship',
    description: 'Elegant weekly worship invitation with gold accents.',
    bg: '#0B1F3A',
    title: 'Sunday Worship',
    subtitle: 'Come, Let Us Worship',
    meta: 'Sunday · 10:00 AM\nMain Sanctuary',
    verse: '"Worship the Lord in the beauty of holiness."\n— Psalm 96:9',
  },
  {
    id: 'tpl-prayer-meeting',
    name: 'Prayer Meeting',
    category: 'prayer-meeting',
    description: 'Quiet, reverent layout for midweek prayer.',
    bg: '#0a1628',
    title: 'Prayer Meeting',
    subtitle: 'Seek His Face Together',
    meta: 'Wednesday · 7:00 PM\nPrayer Hall',
    verse: '"Call to me and I will answer you."\n— Jeremiah 33:3',
    accent: '#8FB8D8',
  },
  {
    id: 'tpl-youth-service',
    name: 'Youth Service',
    category: 'youth-service',
    description: 'Modern energy for youth gatherings.',
    bg: '#0f2744',
    title: 'Youth Night',
    subtitle: 'Faith · Friends · Fire',
    meta: 'Friday · 6:30 PM\nYouth Hall',
    verse: '"Let no one despise your youth."\n— 1 Timothy 4:12',
    accent: '#3DB8A8',
    titleColor: '#FFFFFF',
  },
  {
    id: 'tpl-womens-fellowship',
    name: "Women's Fellowship",
    category: 'womens-fellowship',
    description: 'Warm and inviting design for women\'s meetings.',
    bg: '#2a1f2e',
    title: "Women's Fellowship",
    subtitle: 'Growing in Grace Together',
    meta: 'Saturday · 4:00 PM\nFellowship Hall',
    verse: '"She is clothed with strength and dignity."\n— Proverbs 31:25',
    accent: '#D4A5A5',
  },
  {
    id: 'tpl-mens-fellowship',
    name: "Men's Fellowship",
    category: 'mens-fellowship',
    description: 'Strong, grounded design for men\'s gatherings.',
    bg: '#1a2433',
    title: "Men's Fellowship",
    subtitle: 'Iron Sharpens Iron',
    meta: 'Saturday · 7:00 AM\nChurch Hall',
    verse: '"Be watchful, stand firm in the faith."\n— 1 Corinthians 16:13',
    accent: '#C4A35A',
  },
  {
    id: 'tpl-revival-meeting',
    name: 'Revival Meeting',
    category: 'revival-meeting',
    description: 'Bold revival poster with fiery tones.',
    bg: '#1a0a0a',
    title: 'Revival Meeting',
    subtitle: 'A Fresh Outpouring',
    meta: 'Daily · 6:00 PM\nOpen Air Ground',
    verse: '"Will you not revive us again?"\n— Psalm 85:6',
    accent: '#E07A3D',
    titleColor: '#FFE8D6',
  },
  {
    id: 'tpl-gospel-meeting',
    name: 'Gospel Meeting',
    category: 'gospel-meeting',
    description: 'Clear gospel invitation layout.',
    bg: '#122018',
    title: 'Gospel Meeting',
    subtitle: 'Good News for All',
    meta: 'Sunday · 5:00 PM\nChurch Premises',
    verse: '"Believe in the Lord Jesus, and you will be saved."\n— Acts 16:31',
    accent: '#6FBF8A',
  },
  {
    id: 'tpl-christmas',
    name: 'Christmas Celebration',
    category: 'christmas',
    description: 'Festive Christmas service poster.',
    bg: '#0c1a2e',
    title: 'Christmas Service',
    subtitle: 'Joy to the World',
    meta: 'December 25 · 9:00 AM\nSanctuary',
    verse: '"For unto you is born this day a Savior."\n— Luke 2:11',
    accent: '#C9A227',
    titleColor: '#F8E7C0',
  },
  {
    id: 'tpl-new-year',
    name: 'New Year Service',
    category: 'new-year',
    description: 'Hopeful new year watchnight design.',
    bg: '#101828',
    title: 'New Year Service',
    subtitle: 'New Mercies Every Morning',
    meta: 'December 31 · 11:00 PM\nMain Hall',
    verse: '"Behold, I am making all things new."\n— Revelation 21:5',
    accent: '#A8C5E2',
  },
  {
    id: 'tpl-easter',
    name: 'Easter Sunday',
    category: 'easter',
    description: 'Bright resurrection celebration poster.',
    bg: '#3d2e1e',
    title: 'He Is Risen',
    subtitle: 'Easter Sunday Celebration',
    meta: 'Easter Sunday · 9:00 AM\nChurch Courtyard',
    verse: '"He is not here, for he has risen."\n— Matthew 28:6',
    accent: '#E8C98A',
    titleColor: '#FFF8E7',
  },
  {
    id: 'tpl-good-friday',
    name: 'Good Friday',
    category: 'good-friday',
    description: 'Solemn Good Friday remembrance layout.',
    bg: '#121212',
    title: 'Good Friday',
    subtitle: 'Behold the Cross',
    meta: 'Friday · 12:00 PM\nSanctuary',
    verse: '"It is finished."\n— John 19:30',
    accent: '#A09080',
    titleColor: '#E8E0D8',
  },
  {
    id: 'tpl-church-anniversary',
    name: 'Church Anniversary',
    category: 'church-anniversary',
    description: 'Formal anniversary celebration poster.',
    bg: '#0a1628',
    title: 'Church Anniversary',
    subtitle: "Celebrating God's Faithfulness",
    meta: 'Sunday · 2:30 PM\nNew Jerusalem Church',
    verse: '"Great is Your faithfulness."\n— Lamentations 3:23',
    accent: '#C9A227',
  },
  {
    id: 'tpl-thanksgiving',
    name: 'Thanksgiving Service',
    category: 'thanksgiving',
    description: 'Grateful harvest-inspired thanksgiving design.',
    bg: '#2a1c12',
    title: 'Thanksgiving',
    subtitle: 'Give Thanks to the Lord',
    meta: 'Sunday · 10:00 AM\nSanctuary',
    verse: '"Enter his gates with thanksgiving."\n— Psalm 100:4',
    accent: '#D4A574',
  },
  {
    id: 'tpl-childrens-ministry',
    name: "Children's Ministry",
    category: 'childrens-ministry',
    description: 'Friendly, bright design for kids ministry.',
    bg: '#1a3350',
    title: "Kids' Church",
    subtitle: 'Jesus Loves the Little Children',
    meta: 'Sunday · 10:00 AM\nChildren\'s Hall',
    verse: '"Let the little children come to me."\n— Matthew 19:14',
    accent: '#F0C14A',
    titleColor: '#FFFFFF',
  },
];

export const BUILTIN_TEMPLATES: Template[] = SPECS.map(buildFromSpec);

export function getTemplateById(id: string) {
  return BUILTIN_TEMPLATES.find((t) => t.id === id);
}

export function getTemplatesByCategory(category: TemplateCategory) {
  return BUILTIN_TEMPLATES.filter((t) => t.category === category);
}

export function cloneCanvas(canvas: PosterCanvas): PosterCanvas {
  return JSON.parse(JSON.stringify(canvas)) as PosterCanvas;
}
