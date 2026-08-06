'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect } from 'react';
import {
  Folders,
  LayoutDashboard,
  LayoutTemplate,
  LogOut,
  Shield,
  Sparkles,
} from 'lucide-react';
import { useAuth } from '@/components/providers/auth-provider';
import { ThemeToggle } from '@/components/ui/theme-toggle';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils/cn';

const links = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/templates', label: 'Templates', icon: LayoutTemplate },
  { href: '/folders', label: 'Folders', icon: Folders },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, loading, signOut } = useAuth();

  useEffect(() => {
    if (!loading && !user) {
      router.replace('/login');
    }
  }, [loading, user, router]);

  return (
    <div className="min-h-screen bg-[var(--background)] text-[var(--foreground)]">
      <div className="pointer-events-none fixed inset-0 -z-10 opacity-40">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(201,162,39,0.12),transparent_35%),radial-gradient(circle_at_80%_0%,rgba(61,184,168,0.08),transparent_30%)]" />
      </div>

      <header className="sticky top-0 z-40 border-b border-[var(--border)] bg-[var(--background)]/80 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-8">
            <Link href="/dashboard" className="flex items-center gap-2">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[var(--accent)] text-[var(--accent-foreground)]">
                <Sparkles className="h-4 w-4" />
              </span>
              <span className="font-[family-name:var(--font-display)] text-lg tracking-tight">
                Church Poster AI
              </span>
            </Link>
            <nav className="hidden items-center gap-1 md:flex">
              {links.map((link) => {
                const Icon = link.icon;
                const active = pathname.startsWith(link.href);
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={cn(
                      'inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm transition',
                      active
                        ? 'bg-[var(--surface-2)] text-[var(--foreground)]'
                        : 'text-[var(--muted)] hover:text-[var(--foreground)]',
                    )}
                  >
                    <Icon className="h-4 w-4" />
                    {link.label}
                  </Link>
                );
              })}
              {user?.role === 'admin' && (
                <Link
                  href="/admin"
                  className={cn(
                    'inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm transition',
                    pathname.startsWith('/admin')
                      ? 'bg-[var(--surface-2)] text-[var(--foreground)]'
                      : 'text-[var(--muted)] hover:text-[var(--foreground)]',
                  )}
                >
                  <Shield className="h-4 w-4" />
                  Admin
                </Link>
              )}
            </nav>
          </div>

          <div className="flex items-center gap-2">
            <ThemeToggle />
            <div className="hidden text-right sm:block">
              <p className="text-sm font-medium">{user?.full_name ?? 'Guest'}</p>
              <p className="text-xs text-[var(--muted)]">{user?.email}</p>
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={async () => {
                await signOut();
                router.push('/');
              }}
              aria-label="Sign out"
            >
              <LogOut className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </header>

      <main
        className={
          pathname.startsWith('/editor')
            ? 'mx-auto w-full max-w-none'
            : 'mx-auto max-w-7xl px-4 py-8 sm:px-6'
        }
      >
        {children}
      </main>
    </div>
  );
}
