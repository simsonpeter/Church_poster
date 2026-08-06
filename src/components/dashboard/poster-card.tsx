'use client';

import Link from 'next/link';
import { Copy, MoreHorizontal, Pencil, Trash2 } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import type { Poster } from '@/types';
import { Button } from '@/components/ui/button';
import { useState } from 'react';

export function PosterCard({
  poster,
  onDuplicate,
  onDelete,
  onRename,
}: {
  poster: Poster;
  onDuplicate: (id: string) => void;
  onDelete: (id: string) => void;
  onRename: (id: string, title: string) => void;
}) {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className="group relative overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] transition hover:border-[var(--accent)]/40">
      <Link href={`/editor/${poster.id}`} className="block">
        <div
          className="aspect-[4/5] w-full"
          style={{
            background: `linear-gradient(160deg, ${poster.canvas_json.backgroundColor}, #163836)`,
          }}
        >
          <div className="flex h-full flex-col items-center justify-center px-6 text-center text-[#F5E6C8]">
            <p className="font-[family-name:var(--font-display)] text-2xl leading-tight">
              {poster.title}
            </p>
            <p className="mt-3 text-xs tracking-[0.16em] text-[#C9A227] uppercase">
              {poster.language}
            </p>
          </div>
        </div>
      </Link>

      <div className="flex items-center justify-between gap-2 p-4">
        <div className="min-w-0">
          <p className="truncate font-medium">{poster.title}</p>
          <p className="text-xs text-[var(--muted)]">
            Updated {formatDistanceToNow(new Date(poster.updated_at), { addSuffix: true })}
          </p>
        </div>
        <div className="relative">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setMenuOpen((v) => !v)}
            aria-label="Poster actions"
          >
            <MoreHorizontal className="h-4 w-4" />
          </Button>
          {menuOpen && (
            <div className="absolute right-0 z-20 mt-1 w-40 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-1 shadow-xl">
              <Link
                href={`/editor/${poster.id}`}
                className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-[var(--surface-2)]"
              >
                <Pencil className="h-3.5 w-3.5" /> Edit
              </Link>
              <button
                type="button"
                className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-[var(--surface-2)]"
                onClick={() => {
                  const title = window.prompt('Rename poster', poster.title);
                  if (title) onRename(poster.id, title);
                  setMenuOpen(false);
                }}
              >
                Rename
              </button>
              <button
                type="button"
                className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-[var(--surface-2)]"
                onClick={() => {
                  onDuplicate(poster.id);
                  setMenuOpen(false);
                }}
              >
                <Copy className="h-3.5 w-3.5" /> Duplicate
              </button>
              <button
                type="button"
                className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-red-500 hover:bg-[var(--surface-2)]"
                onClick={() => {
                  if (window.confirm('Delete this poster?')) onDelete(poster.id);
                  setMenuOpen(false);
                }}
              >
                <Trash2 className="h-3.5 w-3.5" /> Delete
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
