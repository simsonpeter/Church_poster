'use client';

import { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Plus, Sparkles, Wand2 } from 'lucide-react';
import { useAuth } from '@/components/providers/auth-provider';
import { PosterCard } from '@/components/dashboard/poster-card';
import { Button } from '@/components/ui/button';
import { Modal } from '@/components/ui/modal';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import {
  createPoster,
  deletePoster,
  duplicatePoster,
  listPosters,
  updatePoster,
} from '@/lib/posters/service';
import type { Poster } from '@/types';

export default function DashboardPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [posters, setPosters] = useState<Poster[]>([]);
  const [aiOpen, setAiOpen] = useState(false);
  const [prompt, setPrompt] = useState(
    'Create a modern church anniversary poster for New Jerusalem Church. Date: 9 August 2026. Time: 2:30 PM. Theme: God\'s Faithfulness.',
  );
  const [generating, setGenerating] = useState(false);

  const refresh = useCallback(async () => {
    if (!user) return;
    const data = await listPosters(user.id);
    setPosters(data);
  }, [user]);

  useEffect(() => {
    if (loading || !user) return;
    const timer = window.setTimeout(() => {
      void refresh();
    }, 0);
    return () => window.clearTimeout(timer);
  }, [user, loading, refresh]);

  async function handleCreateBlank() {
    if (!user) return;
    const poster = await createPoster({ userId: user.id, title: 'Untitled Poster' });
    router.push(`/editor/${poster.id}`);
  }

  async function handleCreateFromAi() {
    if (!user) return;
    setGenerating(true);
    try {
      const res = await fetch('/api/ai/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt, language: user.preferred_language }),
      });
      const data = await res.json();
      const poster = await createPoster({
        userId: user.id,
        title: data.title ?? 'AI Poster',
        canvas: {
          width: 1080,
          height: 1350,
          backgroundColor: data.colors?.background ?? '#0B1F3A',
          backgroundImage: null,
          elements: data.suggestedElements ?? [],
        },
      });
      setAiOpen(false);
      router.push(`/editor/${poster.id}`);
    } finally {
      setGenerating(false);
    }
  }

  return (
    <div>
      <div className="mb-10 flex flex-col justify-between gap-6 md:flex-row md:items-end">
        <div>
          <p className="text-sm tracking-[0.18em] text-[var(--accent)] uppercase">Dashboard</p>
          <h1 className="mt-2 font-[family-name:var(--font-display)] text-4xl">
            Welcome{user?.full_name ? `, ${user.full_name.split(' ')[0]}` : ''}
          </h1>
          <p className="mt-2 text-[var(--muted)]">
            Create a new poster or continue where you left off.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Button variant="secondary" onClick={() => router.push('/templates')}>
            Browse templates
          </Button>
          <Button variant="outline" onClick={() => setAiOpen(true)}>
            <Wand2 className="h-4 w-4" />
            Generate with AI
          </Button>
          <Button onClick={handleCreateBlank}>
            <Plus className="h-4 w-4" />
            New poster
          </Button>
        </div>
      </div>

      {posters.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-[var(--border)] px-6 py-20 text-center">
          <Sparkles className="mx-auto mb-4 h-8 w-8 text-[var(--accent)]" />
          <h2 className="font-[family-name:var(--font-display)] text-2xl">No posters yet</h2>
          <p className="mx-auto mt-2 max-w-md text-[var(--muted)]">
            Start from a template or let AI arrange a professional church poster for you.
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <Button onClick={() => setAiOpen(true)}>Generate with AI</Button>
            <Button variant="outline" onClick={() => router.push('/templates')}>
              View templates
            </Button>
          </div>
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {posters.map((poster) => (
            <PosterCard
              key={poster.id}
              poster={poster}
              onDuplicate={async (id) => {
                await duplicatePoster(id);
                await refresh();
              }}
              onDelete={async (id) => {
                await deletePoster(id);
                await refresh();
              }}
              onRename={async (id, title) => {
                await updatePoster(id, { title });
                await refresh();
              }}
            />
          ))}
        </div>
      )}

      <Modal
        open={aiOpen}
        onClose={() => setAiOpen(false)}
        title="AI Poster Generator"
        className="max-w-2xl"
      >
        <Label htmlFor="ai-prompt">Describe your event</Label>
        <Textarea
          id="ai-prompt"
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          className="mt-1"
        />
        <p className="mt-2 text-xs text-[var(--muted)]">
          Tip: include church name, date, time, and theme for best results.
        </p>
        <div className="mt-6 flex justify-end gap-2">
          <Button variant="ghost" onClick={() => setAiOpen(false)}>
            Cancel
          </Button>
          <Button onClick={handleCreateFromAi} disabled={generating || !prompt.trim()}>
            {generating ? 'Generating…' : 'Create poster'}
          </Button>
        </div>
      </Modal>
    </div>
  );
}
