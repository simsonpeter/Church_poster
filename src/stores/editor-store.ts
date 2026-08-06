'use client';

import { create } from 'zustand';
import type { Canvas, FabricObject } from 'fabric';
import type { Language, PosterCanvas } from '@/types';

interface HistoryEntry {
  json: string;
}

interface EditorState {
  canvas: Canvas | null;
  selectedIds: string[];
  language: Language;
  posterId: string | null;
  posterTitle: string;
  dirty: boolean;
  history: HistoryEntry[];
  historyIndex: number;
  zoom: number;
  setCanvas: (canvas: Canvas | null) => void;
  setSelectedIds: (ids: string[]) => void;
  setLanguage: (lang: Language) => void;
  setPosterMeta: (id: string, title: string) => void;
  setDirty: (dirty: boolean) => void;
  setZoom: (zoom: number) => void;
  pushHistory: () => void;
  undo: () => void;
  redo: () => void;
  canUndo: () => boolean;
  canRedo: () => boolean;
  getActiveObject: () => FabricObject | null;
  exportCanvasJson: () => PosterCanvas | null;
}

const MAX_HISTORY = 50;

export const useEditorStore = create<EditorState>((set, get) => ({
  canvas: null,
  selectedIds: [],
  language: 'en',
  posterId: null,
  posterTitle: 'Untitled Poster',
  dirty: false,
  history: [],
  historyIndex: -1,
  zoom: 0.5,

  setCanvas: (canvas) => set({ canvas }),
  setSelectedIds: (ids) => set({ selectedIds: ids }),
  setLanguage: (language) => set({ language }),
  setPosterMeta: (posterId, posterTitle) => set({ posterId, posterTitle }),
  setDirty: (dirty) => set({ dirty }),
  setZoom: (zoom) => set({ zoom }),

  pushHistory: () => {
    const { canvas, history, historyIndex } = get();
    if (!canvas) return;
    const json = JSON.stringify(canvas.toJSON());
    const trimmed = history.slice(0, historyIndex + 1);
    trimmed.push({ json });
    if (trimmed.length > MAX_HISTORY) trimmed.shift();
    set({
      history: trimmed,
      historyIndex: trimmed.length - 1,
      dirty: true,
    });
  },

  undo: () => {
    const { canvas, history, historyIndex } = get();
    if (!canvas || historyIndex <= 0) return;
    const nextIndex = historyIndex - 1;
    const entry = history[nextIndex];
    if (!entry) return;
    canvas.loadFromJSON(entry.json).then(() => {
      canvas.requestRenderAll();
      set({ historyIndex: nextIndex, dirty: true });
    });
  },

  redo: () => {
    const { canvas, history, historyIndex } = get();
    if (!canvas || historyIndex >= history.length - 1) return;
    const nextIndex = historyIndex + 1;
    const entry = history[nextIndex];
    if (!entry) return;
    canvas.loadFromJSON(entry.json).then(() => {
      canvas.requestRenderAll();
      set({ historyIndex: nextIndex, dirty: true });
    });
  },

  canUndo: () => get().historyIndex > 0,
  canRedo: () => get().historyIndex < get().history.length - 1,

  getActiveObject: () => {
    const canvas = get().canvas;
    if (!canvas) return null;
    return canvas.getActiveObject() ?? null;
  },

  exportCanvasJson: () => {
    const canvas = get().canvas;
    if (!canvas) return null;

    const elements = canvas.getObjects().map((obj) => {
      const anyObj = obj as FabricObject & {
        text?: string;
        fontFamily?: string;
        fontSize?: number;
        fontWeight?: string | number;
        fontStyle?: string;
        textAlign?: 'left' | 'center' | 'right';
        src?: string;
        getSrc?: () => string;
        shadow?: {
          color: string;
          blur: number;
          offsetX: number;
          offsetY: number;
        } | null;
        data?: { id?: string; name?: string; locked?: boolean };
      };

      const type =
        obj.type === 'i-text' || obj.type === 'textbox' || obj.type === 'text'
          ? 'text'
          : obj.type === 'image'
            ? 'image'
            : obj.type === 'circle'
              ? 'circle'
              : 'rect';

      return {
        id: anyObj.data?.id ?? crypto.randomUUID(),
        type: type as 'text' | 'image' | 'rect' | 'circle',
        left: obj.left ?? 0,
        top: obj.top ?? 0,
        width: obj.width,
        height: obj.height,
        scaleX: obj.scaleX,
        scaleY: obj.scaleY,
        angle: obj.angle,
        opacity: obj.opacity,
        fill: typeof obj.fill === 'string' ? obj.fill : undefined,
        stroke: typeof obj.stroke === 'string' ? obj.stroke : undefined,
        strokeWidth: obj.strokeWidth,
        text: anyObj.text,
        fontFamily: anyObj.fontFamily,
        fontSize: anyObj.fontSize,
        fontWeight: anyObj.fontWeight,
        fontStyle: anyObj.fontStyle,
        textAlign: anyObj.textAlign,
        shadow: anyObj.shadow
          ? {
              color: anyObj.shadow.color,
              blur: anyObj.shadow.blur,
              offsetX: anyObj.shadow.offsetX,
              offsetY: anyObj.shadow.offsetY,
            }
          : null,
        src: anyObj.getSrc?.() ?? anyObj.src,
        locked: anyObj.data?.locked ?? !obj.selectable,
        selectable: obj.selectable,
        visible: obj.visible,
        name: anyObj.data?.name,
      };
    });

    return {
      width: canvas.getWidth(),
      height: canvas.getHeight(),
      backgroundColor:
        typeof canvas.backgroundColor === 'string' ? canvas.backgroundColor : '#0B1F3A',
      backgroundImage: null,
      elements,
    };
  },
}));
