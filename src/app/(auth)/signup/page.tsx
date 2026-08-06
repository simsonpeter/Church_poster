'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { FormEvent, useState } from 'react';
import { useAuth } from '@/components/providers/auth-provider';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ThemeToggle } from '@/components/ui/theme-toggle';

export default function SignupPage() {
  const { signUpWithEmail, signInWithGoogle, signInDemo, isDemo } = useAuth();
  const router = useRouter();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError('');
    const result = await signUpWithEmail(email, password, fullName);
    setLoading(false);
    if (result.error) {
      setError(result.error);
      return;
    }
    router.push('/dashboard');
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center px-4">
      <div className="absolute inset-0 bg-[linear-gradient(160deg,#07101d,#0b1f3a_45%,#163836)]" />
      <div className="grain absolute inset-0 opacity-10" />
      <div className="absolute top-4 right-4 z-10">
        <ThemeToggle />
      </div>

      <div className="relative z-10 w-full max-w-md rounded-2xl border border-white/10 bg-[var(--surface)]/95 p-8 shadow-2xl backdrop-blur">
        <p className="text-sm tracking-[0.2em] text-[var(--accent)] uppercase">Get started</p>
        <h1 className="mt-2 font-[family-name:var(--font-display)] text-3xl">
          Create your account
        </h1>
        <p className="mt-2 text-sm text-[var(--muted)]">
          Save posters, organize folders, and generate with AI.
        </p>

        <form onSubmit={onSubmit} className="mt-8 space-y-4">
          <div>
            <Label htmlFor="name">Full name</Label>
            <Input
              id="name"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Pastor John"
            />
          </div>
          <div>
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@church.org"
            />
          </div>
          <div>
            <Label htmlFor="password">Password</Label>
            <Input
              id="password"
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="At least 6 characters"
            />
          </div>
          {error && <p className="text-sm text-red-500">{error}</p>}
          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? 'Creating…' : 'Create account'}
          </Button>
        </form>

        <div className="my-5 flex items-center gap-3 text-xs text-[var(--muted)]">
          <div className="h-px flex-1 bg-[var(--border)]" />
          OR
          <div className="h-px flex-1 bg-[var(--border)]" />
        </div>

        <div className="space-y-2">
          <Button
            variant="outline"
            className="w-full"
            onClick={async () => {
              const result = await signInWithGoogle();
              if (!result.error) router.push('/dashboard');
              else setError(result.error);
            }}
          >
            Continue with Google
          </Button>
          {isDemo && (
            <Button
              variant="secondary"
              className="w-full"
              onClick={() => {
                signInDemo('user');
                router.push('/dashboard');
              }}
            >
              Continue in demo mode
            </Button>
          )}
        </div>

        <p className="mt-6 text-center text-sm text-[var(--muted)]">
          Already have an account?{' '}
          <Link href="/login" className="text-[var(--accent)] hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
