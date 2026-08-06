export type Language = 'en' | 'ta' | 'nl';

export type UserRole = 'user' | 'admin';

export type ExportFormat = 'png' | 'jpg' | 'pdf';

export type ExportPreset =
  | 'original'
  | 'high-res'
  | 'whatsapp'
  | 'facebook'
  | 'instagram-square'
  | 'instagram-story';

export type TemplateCategory =
  | 'sunday-worship'
  | 'prayer-meeting'
  | 'youth-service'
  | 'womens-fellowship'
  | 'mens-fellowship'
  | 'revival-meeting'
  | 'gospel-meeting'
  | 'christmas'
  | 'new-year'
  | 'easter'
  | 'good-friday'
  | 'church-anniversary'
  | 'thanksgiving'
  | 'childrens-ministry';

export interface Profile {
  id: string;
  email: string;
  full_name: string | null;
  avatar_url: string | null;
  role: UserRole;
  preferred_language: Language;
  created_at: string;
  updated_at: string;
}

export interface Folder {
  id: string;
  user_id: string;
  name: string;
  created_at: string;
  updated_at: string;
}

export interface PosterElement {
  id: string;
  type: 'text' | 'image' | 'rect' | 'circle';
  left: number;
  top: number;
  width?: number;
  height?: number;
  scaleX?: number;
  scaleY?: number;
  angle?: number;
  opacity?: number;
  fill?: string;
  stroke?: string;
  strokeWidth?: number;
  text?: string;
  fontFamily?: string;
  fontSize?: number;
  fontWeight?: string | number;
  fontStyle?: string;
  textAlign?: 'left' | 'center' | 'right';
  shadow?: {
    color: string;
    blur: number;
    offsetX: number;
    offsetY: number;
  } | null;
  src?: string;
  locked?: boolean;
  selectable?: boolean;
  visible?: boolean;
  name?: string;
}

export interface PosterCanvas {
  width: number;
  height: number;
  backgroundColor: string;
  backgroundImage?: string | null;
  elements: PosterElement[];
}

export interface Poster {
  id: string;
  user_id: string;
  folder_id: string | null;
  title: string;
  template_id: string | null;
  language: Language;
  canvas_json: PosterCanvas;
  thumbnail_url: string | null;
  created_at: string;
  updated_at: string;
}

export interface Template {
  id: string;
  name: string;
  category: TemplateCategory;
  description: string;
  thumbnail_url: string;
  canvas_json: PosterCanvas;
  languages: Language[];
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface BackgroundAsset {
  id: string;
  name: string;
  category: string;
  url: string;
  thumbnail_url: string;
  tags: string[];
  is_active: boolean;
  created_at: string;
}

export interface FontAsset {
  id: string;
  name: string;
  family: string;
  category: 'serif' | 'sans-serif' | 'display' | 'script';
  url?: string;
  is_active: boolean;
  supports_tamil: boolean;
}

export interface AIGenerateRequest {
  prompt: string;
  language?: Language;
  templateCategory?: TemplateCategory;
  churchName?: string;
}

export interface AIGenerateResponse {
  title: string;
  invitationText: string;
  bibleVerses: Array<{ reference: string; text: string }>;
  colors: {
    primary: string;
    secondary: string;
    accent: string;
    background: string;
    text: string;
  };
  backgroundSuggestions: string[];
  layoutHints: {
    titlePosition: 'top' | 'center' | 'bottom';
    style: 'modern' | 'classic' | 'festive' | 'minimal';
  };
  suggestedElements: PosterElement[];
}

export interface AnalyticsSummary {
  totalUsers: number;
  totalPosters: number;
  totalTemplates: number;
  postersCreatedToday: number;
  popularCategories: Array<{ category: string; count: number }>;
  recentActivity: Array<{ id: string; action: string; created_at: string }>;
}

export const EXPORT_PRESETS: Record<
  ExportPreset,
  { label: string; width: number; height: number; scale?: number }
> = {
  original: { label: 'Original', width: 1080, height: 1350 },
  'high-res': { label: 'High Resolution', width: 2160, height: 2700, scale: 2 },
  whatsapp: { label: 'WhatsApp', width: 800, height: 1000 },
  facebook: { label: 'Facebook Post', width: 1200, height: 630 },
  'instagram-square': { label: 'Instagram Square', width: 1080, height: 1080 },
  'instagram-story': { label: 'Instagram Story', width: 1080, height: 1920 },
};

export const TEMPLATE_CATEGORIES: Array<{
  id: TemplateCategory;
  label: Record<Language, string>;
}> = [
  {
    id: 'sunday-worship',
    label: { en: 'Sunday Worship', ta: 'ஞாயிறு ஆராதனை', nl: 'Zondagsdienst' },
  },
  {
    id: 'prayer-meeting',
    label: { en: 'Prayer Meeting', ta: 'ஜெபக் கூட்டம்', nl: 'Gebedsbijeenkomst' },
  },
  {
    id: 'youth-service',
    label: { en: 'Youth Service', ta: 'இளைஞர் ஆராதனை', nl: 'Jongerendienst' },
  },
  {
    id: 'womens-fellowship',
    label: { en: "Women's Fellowship", ta: 'பெண்கள் கூட்டம்', nl: 'Vrouwengemeenschap' },
  },
  {
    id: 'mens-fellowship',
    label: { en: "Men's Fellowship", ta: 'ஆண்கள் கூட்டம்', nl: 'Mannengemeenschap' },
  },
  {
    id: 'revival-meeting',
    label: { en: 'Revival Meeting', ta: 'எழுப்புதல் கூட்டம்', nl: 'Opwekkingsbijeenkomst' },
  },
  {
    id: 'gospel-meeting',
    label: { en: 'Gospel Meeting', ta: 'சுவிசேஷக் கூட்டம்', nl: 'Evangelisatiebijeenkomst' },
  },
  { id: 'christmas', label: { en: 'Christmas', ta: 'கிறிஸ்துமஸ்', nl: 'Kerstmis' } },
  { id: 'new-year', label: { en: 'New Year', ta: 'புத்தாண்டு', nl: 'Nieuwjaar' } },
  { id: 'easter', label: { en: 'Easter', ta: 'ஈஸ்டர்', nl: 'Pasen' } },
  { id: 'good-friday', label: { en: 'Good Friday', ta: 'நல்ல வெள்ளி', nl: 'Goede Vrijdag' } },
  {
    id: 'church-anniversary',
    label: { en: 'Church Anniversary', ta: 'தேவாலய விழா', nl: 'Kerkjubileum' },
  },
  {
    id: 'thanksgiving',
    label: { en: 'Thanksgiving Service', ta: 'நன்றி செலுத்தும் ஆராதனை', nl: 'Dankdienst' },
  },
  {
    id: 'childrens-ministry',
    label: { en: "Children's Ministry", ta: 'குழந்தைகள் ஊழியம்', nl: 'Kinderministerie' },
  },
];
