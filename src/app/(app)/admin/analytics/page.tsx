'use client';

import { useEffect, useMemo, useSyncExternalStore } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/components/providers/auth-provider';
import { BUILTIN_TEMPLATES } from '@/lib/templates/builtin';
import type { Poster } from '@/types';

const emptySubscribe = () => () => {};

function useLocalPosters() {
  return useSyncExternalStore(
    emptySubscribe,
    () => {
      try {
        return JSON.parse(localStorage.getItem('cpg_posters') || '[]') as Poster[];
      } catch {
        return [] as Poster[];
      }
    },
    () => [] as Poster[],
  );
}

export default function AdminAnalyticsPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const posters = useLocalPosters();

  useEffect(() => {
    if (!loading && user?.role !== 'admin') router.replace('/dashboard');
  }, [user, loading, router]);

  const today = useMemo(() => {
    const start = new Date();
    start.setHours(0, 0, 0, 0);
    return posters.filter((p) => new Date(p.created_at) >= start).length;
  }, [posters]);

  const popular = useMemo(() => {
    const counts = new Map<string, number>();
    for (const poster of posters) {
      const template = BUILTIN_TEMPLATES.find((t) => t.id === poster.template_id);
      const key = template?.category ?? 'custom';
      counts.set(key, (counts.get(key) ?? 0) + 1);
    }
    return [...counts.entries()]
      .map(([category, count]) => ({ category, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 6);
  }, [posters]);

  return (
    <div>
      <h1 className="font-[family-name:var(--font-display)] text-4xl">Analytics</h1>
      <p className="mt-2 mb-8 text-[var(--muted)]">
        Local demo analytics. Wire Supabase events for production reporting.
      </p>

      <div className="mb-8 grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
          <p className="text-sm text-[var(--muted)]">Total posters</p>
          <p className="mt-2 font-[family-name:var(--font-display)] text-3xl">{posters.length}</p>
        </div>
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
          <p className="text-sm text-[var(--muted)]">Created today</p>
          <p className="mt-2 font-[family-name:var(--font-display)] text-3xl">{today}</p>
        </div>
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
          <p className="text-sm text-[var(--muted)]">Templates</p>
          <p className="mt-2 font-[family-name:var(--font-display)] text-3xl">
            {BUILTIN_TEMPLATES.length}
          </p>
        </div>
      </div>

      <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
        <h2 className="font-[family-name:var(--font-display)] text-2xl">Popular categories</h2>
        <div className="mt-4 space-y-3">
          {popular.length === 0 && (
            <p className="text-sm text-[var(--muted)]">Create posters to populate analytics.</p>
          )}
          {popular.map((item) => (
            <div key={item.category} className="flex items-center justify-between text-sm">
              <span>{item.category}</span>
              <span className="text-[var(--accent)]">{item.count}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
