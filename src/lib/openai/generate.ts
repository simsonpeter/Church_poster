import { getOpenAI } from '@/lib/openai/client';
import type { AIGenerateRequest, AIGenerateResponse, Language, PosterElement } from '@/types';
import { nanoid } from 'nanoid';

const VERSES = [
  {
    reference: 'Lamentations 3:22-23',
    text: 'The steadfast love of the Lord never ceases; his mercies never come to an end; they are new every morning; great is your faithfulness.',
  },
  {
    reference: 'Psalm 100:4',
    text: 'Enter his gates with thanksgiving, and his courts with praise! Give thanks to him; bless his name!',
  },
  {
    reference: 'Philippians 4:4',
    text: 'Rejoice in the Lord always; again I will say, rejoice.',
  },
  {
    reference: 'Isaiah 40:31',
    text: 'But they who wait for the Lord shall renew their strength; they shall mount up with wings like eagles.',
  },
  {
    reference: 'Matthew 11:28',
    text: 'Come to me, all who labor and are heavy laden, and I will give you rest.',
  },
  {
    reference: 'John 3:16',
    text: 'For God so loved the world, that he gave his only Son, that whoever believes in him should not perish but have eternal life.',
  },
];

const COLOR_PALETTES = [
  {
    primary: '#0B1F3A',
    secondary: '#163836',
    accent: '#C9A227',
    background: '#0B1F3A',
    text: '#F5E6C8',
  },
  {
    primary: '#1a0a0a',
    secondary: '#4a1810',
    accent: '#E07A3D',
    background: '#1a0a0a',
    text: '#FFE8D6',
  },
  {
    primary: '#0f2744',
    secondary: '#0d7377',
    accent: '#3DB8A8',
    background: '#0f2744',
    text: '#FFFFFF',
  },
  {
    primary: '#0c1a2e',
    secondary: '#1a3a2a',
    accent: '#C9A227',
    background: '#0c1a2e',
    text: '#F8E7C0',
  },
];

function parsePrompt(prompt: string) {
  const dateMatch = prompt.match(/Date:\s*([^.\n]+)/i);
  const timeMatch = prompt.match(/Time:\s*([^.\n]+)/i);
  const themeMatch = prompt.match(/Theme:\s*([^.\n"]+)/i);
  const churchMatch =
    prompt.match(/for\s+([A-Z][\w\s']+Church)/i) ||
    prompt.match(/Church:\s*([^.\n]+)/i);

  return {
    date: dateMatch?.[1]?.trim() ?? 'Coming Soon',
    time: timeMatch?.[1]?.trim() ?? '10:00 AM',
    theme: themeMatch?.[1]?.trim() ?? 'Faith & Hope',
    church: churchMatch?.[1]?.trim() ?? 'Your Church Name',
  };
}

function detectCategory(prompt: string): string {
  const p = prompt.toLowerCase();
  if (p.includes('anniversary')) return 'Church Anniversary';
  if (p.includes('christmas')) return 'Christmas Service';
  if (p.includes('easter')) return 'Easter Celebration';
  if (p.includes('good friday')) return 'Good Friday';
  if (p.includes('new year')) return 'New Year Service';
  if (p.includes('youth')) return 'Youth Service';
  if (p.includes('prayer')) return 'Prayer Meeting';
  if (p.includes('revival')) return 'Revival Meeting';
  if (p.includes('gospel')) return 'Gospel Meeting';
  if (p.includes('thanksgiving')) return 'Thanksgiving Service';
  if (p.includes('children') || p.includes('kids')) return "Children's Ministry";
  if (p.includes('women')) return "Women's Fellowship";
  if (p.includes('men')) return "Men's Fellowship";
  return 'Sunday Worship';
}

function buildElements(
  title: string,
  invitation: string,
  verse: { reference: string; text: string },
  colors: AIGenerateResponse['colors'],
  church: string,
  date: string,
  time: string,
): PosterElement[] {
  return [
    {
      id: nanoid(8),
      type: 'rect',
      left: 60,
      top: 60,
      width: 960,
      height: 1230,
      fill: 'transparent',
      stroke: colors.accent,
      strokeWidth: 2,
      opacity: 0.5,
      name: 'Frame',
    },
    {
      id: nanoid(8),
      type: 'text',
      left: 540,
      top: 160,
      text: title,
      fontFamily: 'Playfair Display',
      fontSize: 64,
      fontWeight: 700,
      fill: colors.text,
      textAlign: 'center',
      name: 'Title',
      shadow: { color: 'rgba(0,0,0,0.4)', blur: 14, offsetX: 0, offsetY: 4 },
    },
    {
      id: nanoid(8),
      type: 'text',
      left: 540,
      top: 320,
      text: invitation,
      fontFamily: 'Source Sans 3',
      fontSize: 28,
      fill: colors.accent,
      textAlign: 'center',
      name: 'Invitation',
    },
    {
      id: nanoid(8),
      type: 'text',
      left: 540,
      top: 520,
      text: `${date}\n${time}`,
      fontFamily: 'Montserrat',
      fontSize: 30,
      fontWeight: 600,
      fill: '#FFFFFF',
      textAlign: 'center',
      name: 'Date & Time',
    },
    {
      id: nanoid(8),
      type: 'text',
      left: 540,
      top: 900,
      text: `"${verse.text}"\n— ${verse.reference}`,
      fontFamily: 'Cormorant Garamond',
      fontSize: 24,
      fontStyle: 'italic',
      fill: '#E8DCC8',
      textAlign: 'center',
      name: 'Bible Verse',
    },
    {
      id: nanoid(8),
      type: 'text',
      left: 540,
      top: 1180,
      text: church,
      fontFamily: 'Montserrat',
      fontSize: 26,
      fontWeight: 600,
      fill: colors.accent,
      textAlign: 'center',
      name: 'Church Name',
    },
  ];
}

export function generateFallback(request: AIGenerateRequest): AIGenerateResponse {
  const parsed = parsePrompt(request.prompt);
  const title = detectCategory(request.prompt);
  const palette =
    COLOR_PALETTES[
      Math.abs(request.prompt.length) % COLOR_PALETTES.length
    ] ?? COLOR_PALETTES[0]!;
  const verses = VERSES.slice(0, 3);
  const invitation = `You are warmly invited to celebrate ${parsed.theme} with us. Join ${parsed.church} for a blessed gathering of worship, fellowship, and thanksgiving.`;

  return {
    title,
    invitationText: invitation,
    bibleVerses: verses,
    colors: palette,
    backgroundSuggestions: ['navy-gold', 'royal-blue', 'dawn-hope', 'deep-worship'],
    layoutHints: {
      titlePosition: 'top',
      style: title.toLowerCase().includes('christmas') ? 'festive' : 'modern',
    },
    suggestedElements: buildElements(
      title,
      `${parsed.theme}`,
      verses[0]!,
      palette,
      parsed.church,
      parsed.date,
      parsed.time,
    ),
  };
}

export async function generatePosterContent(
  request: AIGenerateRequest,
): Promise<AIGenerateResponse> {
  const openai = getOpenAI();
  if (!openai) return generateFallback(request);

  const language = request.language ?? 'en';
  const langName =
    language === 'ta' ? 'Tamil' : language === 'nl' ? 'Dutch' : 'English';

  try {
    const completion = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      response_format: { type: 'json_object' },
      messages: [
        {
          role: 'system',
          content: `You are an expert church poster designer. Return JSON with keys:
title, invitationText, bibleVerses (array of {reference,text}), colors ({primary,secondary,accent,background,text} hex),
backgroundSuggestions (array of ids from: navy-gold,dawn-hope,deep-worship,christmas-night,easter-light,youth-energy,soft-fellowship,revival-fire,pure-white,royal-blue),
layoutHints ({titlePosition: top|center|bottom, style: modern|classic|festive|minimal}).
Write all text in ${langName}. Keep titles concise. Use reverent, inviting church language.`,
        },
        {
          role: 'user',
          content: request.prompt,
        },
      ],
      temperature: 0.7,
    });

    const raw = completion.choices[0]?.message?.content;
    if (!raw) return generateFallback(request);

    const parsed = JSON.parse(raw) as Partial<AIGenerateResponse>;
    const fallback = generateFallback(request);
    const colors = parsed.colors ?? fallback.colors;
    const title = parsed.title ?? fallback.title;
    const invitationText = parsed.invitationText ?? fallback.invitationText;
    const bibleVerses = parsed.bibleVerses?.length ? parsed.bibleVerses : fallback.bibleVerses;
    const promptBits = parsePrompt(request.prompt);

    return {
      title,
      invitationText,
      bibleVerses,
      colors,
      backgroundSuggestions: parsed.backgroundSuggestions ?? fallback.backgroundSuggestions,
      layoutHints: parsed.layoutHints ?? fallback.layoutHints,
      suggestedElements: buildElements(
        title,
        invitationText.slice(0, 120),
        bibleVerses[0]!,
        colors,
        promptBits.church,
        promptBits.date,
        promptBits.time,
      ),
    };
  } catch {
    return generateFallback(request);
  }
}

const TRANSLATIONS: Record<Language, Record<string, string>> = {
  en: {},
  ta: {
    'Sunday Worship': 'ஞாயிறு ஆராதனை',
    'Prayer Meeting': 'ஜெபக் கூட்டம்',
    'Youth Night': 'இளைஞர் இரவு',
    "Women's Fellowship": 'பெண்கள் கூட்டம்',
    "Men's Fellowship": 'ஆண்கள் கூட்டம்',
    'Revival Meeting': 'எழுப்புதல் கூட்டம்',
    'Gospel Meeting': 'சுவிசேஷக் கூட்டம்',
    'Christmas Service': 'கிறிஸ்துமஸ் ஆராதனை',
    'New Year Service': 'புத்தாண்டு ஆராதனை',
    'He Is Risen': 'அவர் உயிர்த்தெழுந்தார்',
    'Good Friday': 'நல்ல வெள்ளி',
    'Church Anniversary': 'தேவாலய விழா',
    Thanksgiving: 'நன்றி செலுத்தும் ஆராதனை',
    "Kids' Church": 'குழந்தைகள் தேவாலயம்',
    'Your Church Name': 'உங்கள் தேவாலய பெயர்',
  },
  nl: {
    'Sunday Worship': 'Zondagsdienst',
    'Prayer Meeting': 'Gebedsbijeenkomst',
    'Youth Night': 'Jongerenavond',
    "Women's Fellowship": 'Vrouwengemeenschap',
    "Men's Fellowship": 'Mannengemeenschap',
    'Revival Meeting': 'Opwekkingsbijeenkomst',
    'Gospel Meeting': 'Evangelisatiebijeenkomst',
    'Christmas Service': 'Kerstdienst',
    'New Year Service': 'Nieuwjaarsdienst',
    'He Is Risen': 'Hij is opgestaan',
    'Good Friday': 'Goede Vrijdag',
    'Church Anniversary': 'Kerkjubileum',
    Thanksgiving: 'Dankdienst',
    "Kids' Church": 'Kinderkerk',
    'Your Church Name': 'Naam van uw kerk',
  },
};

export async function translateText(
  text: string,
  targetLanguage: Language,
  sourceLanguage: Language = 'en',
): Promise<string> {
  if (targetLanguage === sourceLanguage) return text;

  const openai = getOpenAI();
  if (!openai) {
    const dict = TRANSLATIONS[targetLanguage];
    return dict[text] ?? text;
  }

  try {
    const langName =
      targetLanguage === 'ta' ? 'Tamil' : targetLanguage === 'nl' ? 'Dutch' : 'English';
    const completion = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        {
          role: 'system',
          content: `Translate church poster text into ${langName}. Return only the translation, preserve line breaks.`,
        },
        { role: 'user', content: text },
      ],
      temperature: 0.2,
    });
    return completion.choices[0]?.message?.content?.trim() || text;
  } catch {
    const dict = TRANSLATIONS[targetLanguage];
    return dict[text] ?? text;
  }
}

export async function suggestVerses(theme: string, language: Language = 'en') {
  const openai = getOpenAI();
  if (!openai) {
    return VERSES.slice(0, 4);
  }

  try {
    const langName = language === 'ta' ? 'Tamil' : language === 'nl' ? 'Dutch' : 'English';
    const completion = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      response_format: { type: 'json_object' },
      messages: [
        {
          role: 'system',
          content: `Suggest 4 Bible verses for a church poster about the given theme. Return JSON: {verses:[{reference,text}]}. Text in ${langName}.`,
        },
        { role: 'user', content: theme },
      ],
    });
    const raw = completion.choices[0]?.message?.content;
    if (!raw) return VERSES.slice(0, 4);
    const parsed = JSON.parse(raw) as { verses?: Array<{ reference: string; text: string }> };
    return parsed.verses?.length ? parsed.verses : VERSES.slice(0, 4);
  } catch {
    return VERSES.slice(0, 4);
  }
}
