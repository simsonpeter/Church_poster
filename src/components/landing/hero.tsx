'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { ArrowRight, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';

export function Hero() {
  return (
    <section className="relative min-h-[100svh] overflow-hidden">
      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(160deg, #07101d 0%, #0b1f3a 38%, #163836 72%, #2a1c12 100%)',
        }}
      />
      <div className="grain absolute inset-0 opacity-[0.12]" />
      <div className="animate-glow absolute -left-20 top-24 h-72 w-72 rounded-full bg-[radial-gradient(circle,rgba(201,162,39,0.28),transparent_70%)] blur-2xl" />
      <div className="absolute bottom-0 right-0 h-[420px] w-[420px] rounded-full bg-[radial-gradient(circle,rgba(61,184,168,0.18),transparent_70%)] blur-3xl" />

      <div className="relative mx-auto flex min-h-[100svh] max-w-7xl flex-col justify-center px-6 py-24">
        <motion.p
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="mb-5 inline-flex w-fit items-center gap-2 text-sm tracking-[0.22em] text-[#C9A227] uppercase"
        >
          <Sparkles className="h-4 w-4" />
          Church Poster Generator AI
        </motion.p>

        <motion.h1
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.08 }}
          className="max-w-4xl font-[family-name:var(--font-display)] text-5xl leading-[1.05] text-[#F5E6C8] sm:text-6xl md:text-7xl"
        >
          Design sacred invitations in minutes
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.16 }}
          className="mt-6 max-w-xl text-lg text-[#d8cbb5]"
        >
          AI-crafted layouts, beautiful templates, and export-ready sizes for worship,
          fellowship, and celebration.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.24 }}
          className="mt-10 flex flex-wrap gap-3"
        >
          <Link href="/signup">
            <Button size="lg" className="min-w-[180px]">
              Start creating
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
          <Link href="/login">
            <Button
              size="lg"
              variant="outline"
              className="min-w-[160px] border-[#C9A227]/50 text-[#F5E6C8] hover:bg-white/5"
            >
              Sign in
            </Button>
          </Link>
        </motion.div>
      </div>
    </section>
  );
}
