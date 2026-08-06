'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  Download,
  Languages,
  LayoutTemplate,
  Sparkles,
  Wand2,
} from 'lucide-react';
import { Hero } from '@/components/landing/hero';
import { ThemeToggle } from '@/components/ui/theme-toggle';
import { Button } from '@/components/ui/button';
import { TEMPLATE_CATEGORIES } from '@/types';

const features = [
  {
    icon: Wand2,
    title: 'AI Poster Builder',
    text: 'Describe your event once. AI writes titles, invitations, verses, colors, and layout.',
  },
  {
    icon: LayoutTemplate,
    title: '14 Beautiful Templates',
    text: 'Sunday worship, revival, Christmas, anniversary, and more — fully editable.',
  },
  {
    icon: Languages,
    title: 'English · Tamil · Dutch',
    text: 'Translate poster text instantly for multilingual congregations.',
  },
  {
    icon: Download,
    title: 'Social-Ready Export',
    text: 'PNG, JPG, PDF plus WhatsApp, Facebook, and Instagram sizes.',
  },
];

export default function HomePage() {
  return (
    <div className="bg-[var(--background)] text-[var(--foreground)]">
      <div className="fixed top-4 right-4 z-50">
        <ThemeToggle />
      </div>

      <Hero />

      <section className="mx-auto max-w-7xl px-6 py-24">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="mb-12 max-w-2xl"
        >
          <h2 className="font-[family-name:var(--font-display)] text-4xl md:text-5xl">
            Everything your media team needs
          </h2>
          <p className="mt-4 text-[var(--muted)]">
            From first prompt to published poster — one elegant workspace.
          </p>
        </motion.div>

        <div className="grid gap-10 md:grid-cols-2">
          {features.map((feature, index) => {
            const Icon = feature.icon;
            return (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.08 }}
                className="border-t border-[var(--border)] pt-6"
              >
                <Icon className="mb-4 h-6 w-6 text-[var(--accent)]" />
                <h3 className="font-[family-name:var(--font-display)] text-2xl">
                  {feature.title}
                </h3>
                <p className="mt-2 max-w-md text-[var(--muted)]">{feature.text}</p>
              </motion.div>
            );
          })}
        </div>
      </section>

      <section className="border-y border-[var(--border)] bg-[var(--surface)] py-24">
        <div className="mx-auto max-w-7xl px-6">
          <h2 className="mb-10 font-[family-name:var(--font-display)] text-4xl">
            Templates for every gathering
          </h2>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-7">
            {TEMPLATE_CATEGORIES.map((category) => (
              <div
                key={category.id}
                className="rounded-xl border border-[var(--border)] bg-[var(--background)] px-3 py-4 text-center text-sm"
              >
                {category.label.en}
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="relative overflow-hidden px-6 py-28">
        <div className="absolute inset-0 bg-[linear-gradient(135deg,#0b1f3a,#163836)]" />
        <div className="grain absolute inset-0 opacity-10" />
        <div className="relative mx-auto flex max-w-4xl flex-col items-start gap-6 text-[#F5E6C8]">
          <Sparkles className="h-8 w-8 text-[#C9A227]" />
          <h2 className="font-[family-name:var(--font-display)] text-4xl md:text-5xl">
            Ready to announce your next service?
          </h2>
          <p className="max-w-xl text-[#d8cbb5]">
            Jump into the demo workspace instantly — no API keys required to explore.
          </p>
          <Link href="/signup">
            <Button size="lg">Open the studio</Button>
          </Link>
        </div>
      </section>

      <footer className="border-t border-[var(--border)] px-6 py-8 text-sm text-[var(--muted)]">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p>Church Poster Generator AI</p>
          <div className="flex gap-4">
            <Link href="/login">Login</Link>
            <Link href="/signup">Sign up</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
