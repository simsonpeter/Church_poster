'use client';

import { useCallback, useEffect, useState } from 'react';
import { FolderPlus, Trash2 } from 'lucide-react';
import { useAuth } from '@/components/providers/auth-provider';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  createFolder,
  deleteFolder,
  listFolders,
  listPosters,
  renameFolder,
  updatePoster,
} from '@/lib/posters/service';
import type { Folder, Poster } from '@/types';
import Link from 'next/link';

export default function FoldersPage() {
  const { user } = useAuth();
  const [folders, setFolders] = useState<Folder[]>([]);
  const [posters, setPosters] = useState<Poster[]>([]);
  const [name, setName] = useState('');
  const [selected, setSelected] = useState<string | 'unfiled'>('unfiled');

  const refresh = useCallback(async () => {
    if (!user) return;
    const [f, p] = await Promise.all([listFolders(user.id), listPosters(user.id)]);
    setFolders(f);
    setPosters(p);
  }, [user]);

  useEffect(() => {
    if (!user) return;
    const timer = window.setTimeout(() => {
      void refresh();
    }, 0);
    return () => window.clearTimeout(timer);
  }, [user, refresh]);

  const visible =
    selected === 'unfiled'
      ? posters.filter((p) => !p.folder_id)
      : posters.filter((p) => p.folder_id === selected);

  return (
    <div>
      <div className="mb-8">
        <p className="text-sm tracking-[0.18em] text-[var(--accent)] uppercase">Folders</p>
        <h1 className="mt-2 font-[family-name:var(--font-display)] text-4xl">
          Organize your projects
        </h1>
      </div>

      <div className="grid gap-8 lg:grid-cols-[280px_1fr]">
        <aside className="space-y-4">
          <form
            className="flex gap-2"
            onSubmit={async (e) => {
              e.preventDefault();
              if (!user || !name.trim()) return;
              await createFolder(user.id, name.trim());
              setName('');
              await refresh();
            }}
          >
            <Input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="New folder"
            />
            <Button type="submit" size="icon" aria-label="Create folder">
              <FolderPlus className="h-4 w-4" />
            </Button>
          </form>

          <div className="space-y-1">
            <button
              type="button"
              onClick={() => setSelected('unfiled')}
              className={`w-full rounded-lg px-3 py-2 text-left text-sm ${
                selected === 'unfiled' ? 'bg-[var(--surface-2)]' : 'hover:bg-[var(--surface-2)]'
              }`}
            >
              Unfiled ({posters.filter((p) => !p.folder_id).length})
            </button>
            {folders.map((folder) => (
              <div key={folder.id} className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setSelected(folder.id)}
                  className={`flex-1 rounded-lg px-3 py-2 text-left text-sm ${
                    selected === folder.id
                      ? 'bg-[var(--surface-2)]'
                      : 'hover:bg-[var(--surface-2)]'
                  }`}
                >
                  {folder.name} ({posters.filter((p) => p.folder_id === folder.id).length})
                </button>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={async () => {
                    const next = window.prompt('Rename folder', folder.name);
                    if (next) {
                      await renameFolder(folder.id, next);
                      await refresh();
                    }
                  }}
                >
                  ✎
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={async () => {
                    if (window.confirm('Delete folder?')) {
                      await deleteFolder(folder.id);
                      if (selected === folder.id) setSelected('unfiled');
                      await refresh();
                    }
                  }}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            ))}
          </div>
        </aside>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {visible.map((poster) => (
            <div
              key={poster.id}
              className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4"
            >
              <Link href={`/editor/${poster.id}`} className="block">
                <div
                  className="mb-3 aspect-[4/5] rounded-xl"
                  style={{ background: poster.canvas_json.backgroundColor }}
                />
                <p className="font-medium">{poster.title}</p>
              </Link>
              <select
                className="mt-3 w-full rounded-lg border border-[var(--border)] bg-[var(--background)] px-2 py-2 text-sm"
                value={poster.folder_id ?? ''}
                onChange={async (e) => {
                  await updatePoster(poster.id, {
                    folder_id: e.target.value || null,
                  });
                  await refresh();
                }}
              >
                <option value="">Unfiled</option>
                {folders.map((folder) => (
                  <option key={folder.id} value={folder.id}>
                    {folder.name}
                  </option>
                ))}
              </select>
            </div>
          ))}
          {visible.length === 0 && (
            <p className="text-[var(--muted)]">No posters in this folder.</p>
          )}
        </div>
      </div>
    </div>
  );
}
