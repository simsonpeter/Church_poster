'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/components/providers/auth-provider';
import { BUILTIN_TEMPLATES } from '@/lib/templates/builtin';

export default function AdminTemplatesPage() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && user?.role !== 'admin') router.replace('/dashboard');
  }, [user, loading, router]);

  return (
    <div>
      <h1 className="font-[family-name:var(--font-display)] text-4xl">Manage templates</h1>
      <p className="mt-2 mb-8 text-[var(--muted)]">
        Built-in templates ship with the app. Connect Supabase to enable remote CRUD.
      </p>
      <div className="overflow-x-auto rounded-2xl border border-[var(--border)]">
        <table className="min-w-full text-left text-sm">
          <thead className="bg-[var(--surface-2)]">
            <tr>
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3">Languages</th>
              <th className="px-4 py-3">Status</th>
            </tr>
          </thead>
          <tbody>
            {BUILTIN_TEMPLATES.map((template) => (
              <tr key={template.id} className="border-t border-[var(--border)]">
                <td className="px-4 py-3">{template.name}</td>
                <td className="px-4 py-3">{template.category}</td>
                <td className="px-4 py-3">{template.languages.join(', ')}</td>
                <td className="px-4 py-3">
                  {template.is_active ? 'Active' : 'Inactive'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
