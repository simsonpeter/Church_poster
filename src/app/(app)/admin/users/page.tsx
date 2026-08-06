'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/components/providers/auth-provider';

export default function AdminUsersPage() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && user?.role !== 'admin') router.replace('/dashboard');
  }, [user, loading, router]);

  const demoUsers = [
    user,
    {
      id: 'demo-user',
      email: 'demo@church.org',
      full_name: 'Demo User',
      role: 'user',
      preferred_language: 'en',
    },
  ].filter(Boolean);

  return (
    <div>
      <h1 className="font-[family-name:var(--font-display)] text-4xl">Users</h1>
      <p className="mt-2 mb-8 text-[var(--muted)]">
        Demo mode shows local sessions. Connect Supabase for full user management.
      </p>
      <div className="overflow-x-auto rounded-2xl border border-[var(--border)]">
        <table className="min-w-full text-left text-sm">
          <thead className="bg-[var(--surface-2)]">
            <tr>
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Email</th>
              <th className="px-4 py-3">Role</th>
              <th className="px-4 py-3">Language</th>
            </tr>
          </thead>
          <tbody>
            {demoUsers.map((u) => (
              <tr key={u!.id} className="border-t border-[var(--border)]">
                <td className="px-4 py-3">{u!.full_name}</td>
                <td className="px-4 py-3">{u!.email}</td>
                <td className="px-4 py-3">{u!.role}</td>
                <td className="px-4 py-3">{u!.preferred_language}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
