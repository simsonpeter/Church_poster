'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/components/providers/auth-provider';
import { BUILTIN_FONTS } from '@/lib/templates/fonts';

export default function AdminFontsPage() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && user?.role !== 'admin') router.replace('/dashboard');
  }, [user, loading, router]);

  return (
    <div>
      <h1 className="font-[family-name:var(--font-display)] text-4xl">Font catalog</h1>
      <p className="mt-2 mb-8 text-[var(--muted)]">
        Includes Tamil-capable fonts for multilingual posters.
      </p>
      <div className="grid gap-4 md:grid-cols-2">
        {BUILTIN_FONTS.map((font) => (
          <div
            key={font.id}
            className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5"
          >
            <p className="text-sm text-[var(--muted)]">{font.category}</p>
            <p className="mt-2 text-2xl" style={{ fontFamily: font.family }}>
              {font.name}
            </p>
            <p className="mt-2 text-sm text-[var(--muted)]">
              Tamil support: {font.supports_tamil ? 'Yes' : 'No'}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
