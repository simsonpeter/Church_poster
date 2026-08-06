import type { Folder, Poster, Profile, Template, BackgroundAsset, FontAsset } from '@/types';
import { BUILTIN_TEMPLATES } from '@/lib/templates/builtin';
import { BUILTIN_BACKGROUNDS } from '@/lib/templates/backgrounds';
import { BUILTIN_FONTS } from '@/lib/templates/fonts';

const KEYS = {
  profile: 'cpg_profile',
  posters: 'cpg_posters',
  folders: 'cpg_folders',
  session: 'cpg_session',
} as const;

type Session = { user: Profile };

let memorySession: Session | null | undefined;
const listeners = new Set<() => void>();

function canUseStorage() {
  return typeof window !== 'undefined';
}

function read<T>(key: string, fallback: T): T {
  if (!canUseStorage()) return fallback;
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function write<T>(key: string, value: T) {
  if (!canUseStorage()) return;
  localStorage.setItem(key, JSON.stringify(value));
}

function notify() {
  listeners.forEach((listener) => listener());
}

export function isDemoMode() {
  return (
    process.env.NEXT_PUBLIC_DEMO_MODE === 'true' ||
    !process.env.NEXT_PUBLIC_SUPABASE_URL ||
    process.env.NEXT_PUBLIC_SUPABASE_URL.includes('your-project')
  );
}

export function subscribeDemoSession(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function getDemoSessionSnapshot(): Profile | null {
  if (memorySession !== undefined) {
    return memorySession?.user ?? null;
  }
  if (!canUseStorage()) return null;
  memorySession = read<Session | null>(KEYS.session, null);
  return memorySession?.user ?? null;
}

export function getDemoSessionServerSnapshot(): Profile | null {
  return null;
}

export const demoStore = {
  getSession(): Session | null {
    if (memorySession !== undefined) return memorySession;
    if (!canUseStorage()) return null;
    memorySession = read<Session | null>(KEYS.session, null);
    return memorySession;
  },

  setSession(profile: Profile | null) {
    if (!profile) {
      memorySession = null;
      if (canUseStorage()) localStorage.removeItem(KEYS.session);
      notify();
      return;
    }
    memorySession = { user: profile };
    write(KEYS.session, memorySession);
    write(KEYS.profile, profile);
    notify();
  },

  getProfile(): Profile | null {
    return read(KEYS.profile, null);
  },

  upsertProfile(profile: Profile) {
    write(KEYS.profile, profile);
    const session = this.getSession();
    if (session) {
      memorySession = { user: profile };
      write(KEYS.session, memorySession);
      notify();
    }
  },

  listPosters(userId: string): Poster[] {
    return read<Poster[]>(KEYS.posters, []).filter((p) => p.user_id === userId);
  },

  getPoster(id: string): Poster | null {
    return read<Poster[]>(KEYS.posters, []).find((p) => p.id === id) ?? null;
  },

  savePoster(poster: Poster) {
    const all = read<Poster[]>(KEYS.posters, []);
    const idx = all.findIndex((p) => p.id === poster.id);
    if (idx >= 0) all[idx] = poster;
    else all.unshift(poster);
    write(KEYS.posters, all);
  },

  deletePoster(id: string) {
    write(
      KEYS.posters,
      read<Poster[]>(KEYS.posters, []).filter((p) => p.id !== id),
    );
  },

  listFolders(userId: string): Folder[] {
    return read<Folder[]>(KEYS.folders, []).filter((f) => f.user_id === userId);
  },

  saveFolder(folder: Folder) {
    const all = read<Folder[]>(KEYS.folders, []);
    const idx = all.findIndex((f) => f.id === folder.id);
    if (idx >= 0) all[idx] = folder;
    else all.unshift(folder);
    write(KEYS.folders, all);
  },

  deleteFolder(id: string) {
    write(
      KEYS.folders,
      read<Folder[]>(KEYS.folders, []).filter((f) => f.id !== id),
    );
    const posters = read<Poster[]>(KEYS.posters, []).map((p) =>
      p.folder_id === id ? { ...p, folder_id: null } : p,
    );
    write(KEYS.posters, posters);
  },

  listTemplates(): Template[] {
    return BUILTIN_TEMPLATES;
  },

  listBackgrounds(): BackgroundAsset[] {
    return BUILTIN_BACKGROUNDS;
  },

  listFonts(): FontAsset[] {
    return BUILTIN_FONTS;
  },
};
