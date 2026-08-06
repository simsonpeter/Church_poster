'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import dynamic from 'next/dynamic';
import { useAuth } from '@/components/providers/auth-provider';
import { EditorToolbar } from '@/components/editor/toolbar';
import { PropertiesPanel } from '@/components/editor/properties-panel';
import { LayersPanel } from '@/components/editor/layers-panel';
import { AiPanel } from '@/components/editor/ai-panel';
import { ExportModal } from '@/components/editor/export-modal';
import { getPoster, updatePoster } from '@/lib/posters/service';
import { useEditorStore } from '@/stores/editor-store';
import type { Poster } from '@/types';

const EditorCanvas = dynamic(
  () => import('@/components/editor/editor-canvas').then((m) => m.EditorCanvas),
  { ssr: false, loading: () => <div className="flex flex-1 items-center justify-center">Loading canvas…</div> },
);

type Tab = 'properties' | 'layers' | 'ai';

export default function EditorPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { user, loading } = useAuth();
  const [poster, setPoster] = useState<Poster | null>(null);
  const [tab, setTab] = useState<Tab>('ai');
  const [exportOpen, setExportOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const setPosterMeta = useEditorStore((s) => s.setPosterMeta);
  const setLanguage = useEditorStore((s) => s.setLanguage);
  const exportCanvasJson = useEditorStore((s) => s.exportCanvasJson);
  const setDirty = useEditorStore((s) => s.setDirty);

  useEffect(() => {
    if (loading) return;
    if (!user) {
      router.replace('/login');
      return;
    }
    void getPoster(params.id).then((data) => {
      if (!data) {
        router.replace('/dashboard');
        return;
      }
      setPoster(data);
      setPosterMeta(data.id, data.title);
      setLanguage(data.language);
    });
  }, [params.id, user, loading, router, setPosterMeta, setLanguage]);

  async function handleSave() {
    if (!poster) return;
    const canvasJson = exportCanvasJson();
    if (!canvasJson) return;
    setSaving(true);
    const updated = await updatePoster(poster.id, {
      canvas_json: canvasJson,
      thumbnail_url: canvasJson.backgroundColor,
    });
    if (updated) setPoster(updated);
    setDirty(false);
    setSaving(false);
  }

  if (!poster) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center text-[var(--muted)]">
        Loading editor…
      </div>
    );
  }

  return (
    <div className="-mx-4 -my-8 flex h-[calc(100vh-4rem)] flex-col sm:-mx-6">
      <EditorToolbar
        onSave={handleSave}
        onExport={() => setExportOpen(true)}
        saving={saving}
      />
      <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
        <EditorCanvas initialData={poster.canvas_json} />
        <aside className="flex w-full shrink-0 flex-col border-t border-[var(--border)] bg-[var(--surface)] lg:w-[340px] lg:border-t-0 lg:border-l">
          <div className="flex border-b border-[var(--border)]">
            {(
              [
                ['ai', 'AI'],
                ['properties', 'Style'],
                ['layers', 'Layers'],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setTab(id)}
                className={`flex-1 px-3 py-3 text-sm ${
                  tab === id
                    ? 'border-b-2 border-[var(--accent)] text-[var(--foreground)]'
                    : 'text-[var(--muted)]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
          <div className="max-h-[40vh] min-h-0 overflow-y-auto lg:max-h-none lg:flex-1">
            {tab === 'ai' && <AiPanel />}
            {tab === 'properties' && <PropertiesPanel />}
            {tab === 'layers' && <LayersPanel />}
          </div>
        </aside>
      </div>
      <ExportModal open={exportOpen} onClose={() => setExportOpen(false)} />
    </div>
  );
}
