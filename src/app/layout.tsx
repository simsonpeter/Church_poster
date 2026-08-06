import type { Metadata } from 'next';
import {
  Cormorant_Garamond,
  Great_Vibes,
  Montserrat,
  Mukta_Malar,
  Noto_Sans_Tamil,
  Oswald,
  Playfair_Display,
  Source_Sans_3,
} from 'next/font/google';
import { AppProviders } from '@/components/providers/app-providers';
import './globals.css';

const playfair = Playfair_Display({
  subsets: ['latin'],
  variable: '--font-playfair',
});

const sourceSans = Source_Sans_3({
  subsets: ['latin'],
  variable: '--font-source',
});

const cormorant = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-cormorant',
});

const montserrat = Montserrat({
  subsets: ['latin'],
  variable: '--font-montserrat',
});

const greatVibes = Great_Vibes({
  subsets: ['latin'],
  weight: '400',
  variable: '--font-great-vibes',
});

const oswald = Oswald({
  subsets: ['latin'],
  variable: '--font-oswald',
});

const notoTamil = Noto_Sans_Tamil({
  subsets: ['tamil'],
  variable: '--font-noto-tamil',
});

const mukta = Mukta_Malar({
  subsets: ['tamil', 'latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-mukta',
});

export const metadata: Metadata = {
  title: 'Church Poster Generator AI',
  description:
    'Create beautiful church event posters with AI. Templates, drag-and-drop editing, multilingual support, and social-ready export.',
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${playfair.variable} ${sourceSans.variable} ${cormorant.variable} ${montserrat.variable} ${greatVibes.variable} ${oswald.variable} ${notoTamil.variable} ${mukta.variable} h-full`}
    >
      <body
        className="min-h-full antialiased"
        style={
          {
            ['--font-display' as string]: 'var(--font-playfair)',
            ['--font-body' as string]: 'var(--font-source)',
          } as React.CSSProperties
        }
      >
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}
