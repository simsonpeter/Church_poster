'use client';

import Link from 'next/link';
import { useEffect, useSyncExternalStore } from 'react';
import { useRouter } from 'next/navigation';
import {
  BarChart3,
  ImageIcon,
  LayoutTemplate,
  Type,
  Users,
} from 'lucide-react';
import { useAuth } from '@/components/providers/auth-provider';
import { BUILTIN_TEMPLATES } from '@/lib/templates/builtin';
import { BUILTIN_BACKGROUNDS } from '@/lib/templates/backgrounds';
import { BUILTIN_FONTS } from '@/lib/templates/fonts';

const links = [
  { href: '/admin/templates', label: 'Templates', icon: LayoutTemplate },
  { href: '/admin/backgrounds', label: 'Backgrounds', icon: ImageIcon },
  { href: '/admin/fonts', label: 'Fonts', icon: Type },
  { href: '/admin/users', label: 'Users', icon: Users },
  { href: '/admin/analytics', label: 'Analytics', icon: BarChart3 },
];

const emptySubscribe = () => () => {};

function usePosterCount() {
  return useSyncExternalStore(
    emptySubscribe,
    () => {
      try {
        const all = JSON.parse(localStorage.getItem('cpg_posters') || '[]') as unknown[];
        return all.length;
      } catch {
        return 0;
      }
    },
    () => 0,
  );
}

export default function AdminPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const posterCount = usePosterCount();

  useEffect(() => {
    if (!loading && (!user || user.role !== 'admin')) {
      router.replace('/dashboard');
    }
  }, [user, loading, router]);

  if (!user || user.role !== 'admin') return null;

  return (
    <div>
      <div className="mb-10">
        <p className="text-sm tracking-[0.18em] text-[var(--accent)] uppercase">Admin</p>
        <h1 className="mt-2 font-[family-name:var(--font-display)] text-4xl">
          Studio control center
        </h1>
        <p className="mt-2 text-[var(--muted)]">
          Manage templates, assets, users, and usage analytics.
        </p>
      </div>

      <div className="mb-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: 'Templates', value: BUILTIN_TEMPLATES.length },
          { label: 'Backgrounds', value: BUILTIN_BACKGROUNDS.length },
          { label: 'Fonts', value: BUILTIN_FONTS.length },
          { label: 'Posters saved', value: posterCount },
        ].map((stat) => (
          <div
            key={stat.label}
            className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5"
          >
            <p className="text-sm text-[var(--muted)]">{stat.label}</p>
            <p className="mt-2 font-[family-name:var(--font-display)] text-3xl">{stat.value}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {links.map((link) => {
          const Icon = link.icon;
          return (
            <Link
              key={link.href}
              href={link.href}
              className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 transition hover:border-[var(--accent)]/40"
            >
              <Icon className="mb-4 h-6 w-6 text-[var(--accent)]" />
              <h2 className="font-[family-name:var(--font-display)] text-2xl">{link.label}</h2>
              <p className="mt-2 text-sm text-[var(--muted)]">
                Open {link.label.toLowerCase()} manager
              </p>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
