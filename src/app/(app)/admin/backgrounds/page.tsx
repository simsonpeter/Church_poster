'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/components/providers/auth-provider';
import { GRADIENT_BACKGROUNDS } from '@/lib/templates/backgrounds';

export default function AdminBackgroundsPage() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && user?.role !== 'admin') router.replace('/dashboard');
  }, [user, loading, router]);

  return (
    <div>
      <h1 className="font-[family-name:var(--font-display)] text-4xl">Background library</h1>
      <p className="mt-2 mb-8 text-[var(--muted)]">
        Curated color atmospheres used across templates and the editor.
      </p>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {GRADIENT_BACKGROUNDS.map((bg) => (
          <div
            key={bg.id}
            className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)]"
          >
            <div className="h-28" style={{ background: bg.value }} />
            <div className="p-4">
              <p className="font-medium">{bg.name}</p>
              <p className="mt-1 text-xs text-[var(--muted)]">{bg.tags.join(' · ')}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
