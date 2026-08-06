'use client';

import { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/components/providers/auth-provider';
import { Button } from '@/components/ui/button';
import { BUILTIN_TEMPLATES } from '@/lib/templates/builtin';
import { createPoster } from '@/lib/posters/service';
import { TEMPLATE_CATEGORIES, type TemplateCategory } from '@/types';

export default function TemplatesPage() {
  const { user } = useAuth();
  const router = useRouter();
  const [category, setCategory] = useState<TemplateCategory | 'all'>('all');
  const [creating, setCreating] = useState<string | null>(null);

  const templates = useMemo(
    () =>
      category === 'all'
        ? BUILTIN_TEMPLATES
        : BUILTIN_TEMPLATES.filter((t) => t.category === category),
    [category],
  );

  async function openTemplate(templateId: string) {
    if (!user) return;
    setCreating(templateId);
    const poster = await createPoster({
      userId: user.id,
      templateId,
    });
    router.push(`/editor/${poster.id}`);
  }

  return (
    <div>
      <div className="mb-8">
        <p className="text-sm tracking-[0.18em] text-[var(--accent)] uppercase">Templates</p>
        <h1 className="mt-2 font-[family-name:var(--font-display)] text-4xl">
          Beautiful starting points
        </h1>
        <p className="mt-2 text-[var(--muted)]">
          Pick a template, then customize every element in the editor.
        </p>
      </div>

      <div className="mb-8 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setCategory('all')}
          className={`rounded-full px-3 py-1.5 text-sm ${
            category === 'all'
              ? 'bg-[var(--accent)] text-[var(--accent-foreground)]'
              : 'bg-[var(--surface-2)] text-[var(--muted)]'
          }`}
        >
          All
        </button>
        {TEMPLATE_CATEGORIES.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => setCategory(cat.id)}
            className={`rounded-full px-3 py-1.5 text-sm ${
              category === cat.id
                ? 'bg-[var(--accent)] text-[var(--accent-foreground)]'
                : 'bg-[var(--surface-2)] text-[var(--muted)]'
            }`}
          >
            {cat.label.en}
          </button>
        ))}
      </div>

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {templates.map((template) => (
          <div
            key={template.id}
            className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)]"
          >
            <div
              className="aspect-[4/5] p-6 text-center text-[#F5E6C8]"
              style={{
                background: `linear-gradient(160deg, ${template.canvas_json.backgroundColor}, #163836)`,
              }}
            >
              <div className="flex h-full flex-col items-center justify-center">
                <p className="font-[family-name:var(--font-display)] text-3xl">
                  {template.name}
                </p>
                <p className="mt-3 text-sm text-[#C9A227]">Editable template</p>
              </div>
            </div>
            <div className="space-y-3 p-4">
              <p className="text-sm text-[var(--muted)]">{template.description}</p>
              <Button
                className="w-full"
                disabled={creating === template.id}
                onClick={() => openTemplate(template.id)}
              >
                {creating === template.id ? 'Opening…' : 'Use template'}
              </Button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
