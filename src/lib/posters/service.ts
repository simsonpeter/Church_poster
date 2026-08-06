import { nanoid } from 'nanoid';
import { demoStore, isDemoMode } from '@/lib/utils/demo-store';
import { cloneCanvas, getTemplateById } from '@/lib/templates/builtin';
import type { Folder, Language, Poster, PosterCanvas } from '@/types';
import { createClient } from '@/lib/supabase/client';

function blankCanvas(): PosterCanvas {
  return {
    width: 1080,
    height: 1350,
    backgroundColor: '#0B1F3A',
    backgroundImage: null,
    elements: [],
  };
}

export async function listPosters(userId: string): Promise<Poster[]> {
  if (isDemoMode()) {
    return demoStore.listPosters(userId).sort((a, b) => b.updated_at.localeCompare(a.updated_at));
  }

  const supabase = createClient();
  if (!supabase) return [];
  const { data } = await supabase
    .from('posters')
    .select('*')
    .eq('user_id', userId)
    .order('updated_at', { ascending: false });
  return (data as Poster[]) ?? [];
}

export async function getPoster(id: string): Promise<Poster | null> {
  if (isDemoMode()) return demoStore.getPoster(id);

  const supabase = createClient();
  if (!supabase) return null;
  const { data } = await supabase.from('posters').select('*').eq('id', id).single();
  return (data as Poster) ?? null;
}

export async function createPoster(input: {
  userId: string;
  title?: string;
  templateId?: string | null;
  language?: Language;
  folderId?: string | null;
  canvas?: PosterCanvas;
}): Promise<Poster> {
  const template = input.templateId ? getTemplateById(input.templateId) : null;
  const now = new Date().toISOString();
  const poster: Poster = {
    id: nanoid(12),
    user_id: input.userId,
    folder_id: input.folderId ?? null,
    title: input.title ?? template?.name ?? 'Untitled Poster',
    template_id: input.templateId ?? null,
    language: input.language ?? 'en',
    canvas_json: input.canvas ?? (template ? cloneCanvas(template.canvas_json) : blankCanvas()),
    thumbnail_url: template?.thumbnail_url ?? null,
    created_at: now,
    updated_at: now,
  };

  if (isDemoMode()) {
    demoStore.savePoster(poster);
    return poster;
  }

  const supabase = createClient();
  if (!supabase) {
    demoStore.savePoster(poster);
    return poster;
  }

  const { data, error } = await supabase.from('posters').insert(poster).select().single();
  if (error || !data) {
    demoStore.savePoster(poster);
    return poster;
  }
  return data as Poster;
}

export async function updatePoster(
  id: string,
  patch: Partial<Pick<Poster, 'title' | 'folder_id' | 'language' | 'canvas_json' | 'thumbnail_url'>>,
): Promise<Poster | null> {
  const existing = await getPoster(id);
  if (!existing) return null;

  const updated: Poster = {
    ...existing,
    ...patch,
    updated_at: new Date().toISOString(),
  };

  if (isDemoMode()) {
    demoStore.savePoster(updated);
    return updated;
  }

  const supabase = createClient();
  if (!supabase) {
    demoStore.savePoster(updated);
    return updated;
  }

  const { data } = await supabase.from('posters').update(patch).eq('id', id).select().single();
  return (data as Poster) ?? updated;
}

export async function deletePoster(id: string): Promise<void> {
  if (isDemoMode()) {
    demoStore.deletePoster(id);
    return;
  }

  const supabase = createClient();
  if (!supabase) {
    demoStore.deletePoster(id);
    return;
  }
  await supabase.from('posters').delete().eq('id', id);
}

export async function duplicatePoster(id: string): Promise<Poster | null> {
  const existing = await getPoster(id);
  if (!existing) return null;
  return createPoster({
    userId: existing.user_id,
    title: `${existing.title} (Copy)`,
    templateId: existing.template_id,
    language: existing.language,
    folderId: existing.folder_id,
    canvas: cloneCanvas(existing.canvas_json),
  });
}

export async function listFolders(userId: string): Promise<Folder[]> {
  if (isDemoMode()) return demoStore.listFolders(userId);

  const supabase = createClient();
  if (!supabase) return [];
  const { data } = await supabase
    .from('folders')
    .select('*')
    .eq('user_id', userId)
    .order('name');
  return (data as Folder[]) ?? [];
}

export async function createFolder(userId: string, name: string): Promise<Folder> {
  const folder: Folder = {
    id: nanoid(10),
    user_id: userId,
    name,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };

  if (isDemoMode()) {
    demoStore.saveFolder(folder);
    return folder;
  }

  const supabase = createClient();
  if (!supabase) {
    demoStore.saveFolder(folder);
    return folder;
  }

  const { data } = await supabase.from('folders').insert(folder).select().single();
  return (data as Folder) ?? folder;
}

export async function renameFolder(id: string, name: string): Promise<void> {
  if (isDemoMode()) {
    const folders = demoStore.listFolders(demoStore.getProfile()?.id ?? '');
    const folder = folders.find((f) => f.id === id);
    if (folder) demoStore.saveFolder({ ...folder, name, updated_at: new Date().toISOString() });
    return;
  }

  const supabase = createClient();
  if (!supabase) return;
  await supabase.from('folders').update({ name }).eq('id', id);
}

export async function deleteFolder(id: string): Promise<void> {
  if (isDemoMode()) {
    demoStore.deleteFolder(id);
    return;
  }

  const supabase = createClient();
  if (!supabase) {
    demoStore.deleteFolder(id);
    return;
  }
  await supabase.from('folders').delete().eq('id', id);
}
