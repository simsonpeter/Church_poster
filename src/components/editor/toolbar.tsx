'use client';

import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  Copy,
  Download,
  ImagePlus,
  Lock,
  Redo2,
  Save,
  Type,
  Undo2,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { IText, FabricImage, Rect } from 'fabric';
import { Button } from '@/components/ui/button';
import { useEditorStore } from '@/stores/editor-store';
import { nanoid } from 'nanoid';

export function EditorToolbar({
  onSave,
  onExport,
  saving,
}: {
  onSave: () => void;
  onExport: () => void;
  saving?: boolean;
}) {
  const canvas = useEditorStore((s) => s.canvas);
  const undo = useEditorStore((s) => s.undo);
  const redo = useEditorStore((s) => s.redo);
  const canUndo = useEditorStore((s) => s.canUndo);
  const canRedo = useEditorStore((s) => s.canRedo);
  const pushHistory = useEditorStore((s) => s.pushHistory);
  const zoom = useEditorStore((s) => s.zoom);
  const setZoom = useEditorStore((s) => s.setZoom);
  const posterTitle = useEditorStore((s) => s.posterTitle);

  function addText() {
    if (!canvas) return;
    const text = new IText('New text', {
      left: 540,
      top: 600,
      originX: 'center',
      fontFamily: 'Source Sans 3',
      fontSize: 36,
      fill: '#FFFFFF',
      textAlign: 'center',
    });
    text.set('data', { id: nanoid(8), name: 'Text', locked: false });
    canvas.add(text);
    canvas.setActiveObject(text);
    canvas.requestRenderAll();
    pushHistory();
  }

  async function addImage(file: File) {
    if (!canvas) return;
    const url = URL.createObjectURL(file);
    const img = await FabricImage.fromURL(url);
    img.scaleToWidth(320);
    img.set({ left: 200, top: 200 });
    img.set('data', { id: nanoid(8), name: 'Image', locked: false });
    canvas.add(img);
    canvas.setActiveObject(img);
    canvas.requestRenderAll();
    pushHistory();
  }

  function addShape() {
    if (!canvas) return;
    const rect = new Rect({
      left: 200,
      top: 200,
      width: 240,
      height: 120,
      fill: 'rgba(201,162,39,0.25)',
      stroke: '#C9A227',
      strokeWidth: 2,
    });
    rect.set('data', { id: nanoid(8), name: 'Shape', locked: false });
    canvas.add(rect);
    canvas.setActiveObject(rect);
    canvas.requestRenderAll();
    pushHistory();
  }

  function duplicateActive() {
    if (!canvas) return;
    const active = canvas.getActiveObject();
    if (!active) return;
    active.clone().then((cloned) => {
      cloned.set({
        left: (active.left ?? 0) + 24,
        top: (active.top ?? 0) + 24,
      });
      cloned.set('data', {
        id: nanoid(8),
        name: ((active.get('data') as { name?: string } | undefined)?.name ?? 'Copy') + ' copy',
        locked: false,
      });
      canvas.add(cloned);
      canvas.setActiveObject(cloned);
      canvas.requestRenderAll();
      pushHistory();
    });
  }

  function toggleLock() {
    if (!canvas) return;
    const active = canvas.getActiveObject();
    if (!active) return;
    const data = (active.get('data') as { locked?: boolean; id?: string; name?: string }) ?? {};
    const locked = !data.locked;
    active.set({
      selectable: !locked,
      evented: !locked,
      lockMovementX: locked,
      lockMovementY: locked,
      lockScalingX: locked,
      lockScalingY: locked,
      lockRotation: locked,
    });
    active.set('data', { ...data, locked });
    canvas.discardActiveObject();
    canvas.requestRenderAll();
    pushHistory();
  }

  function align(align: 'left' | 'center' | 'right') {
    if (!canvas) return;
    const active = canvas.getActiveObject();
    if (!active || !('textAlign' in active)) return;
    active.set({ textAlign: align });
    canvas.requestRenderAll();
    pushHistory();
  }

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border)] bg-[var(--surface)] px-4 py-3">
      <div className="min-w-0">
        <p className="truncate font-[family-name:var(--font-display)] text-lg">{posterTitle}</p>
      </div>
      <div className="flex flex-wrap items-center gap-1">
        <Button variant="ghost" size="icon" onClick={undo} disabled={!canUndo()} title="Undo">
          <Undo2 className="h-4 w-4" />
        </Button>
        <Button variant="ghost" size="icon" onClick={redo} disabled={!canRedo()} title="Redo">
          <Redo2 className="h-4 w-4" />
        </Button>
        <Button variant="ghost" size="icon" onClick={addText} title="Add text">
          <Type className="h-4 w-4" />
        </Button>
        <label className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg hover:bg-[var(--surface-2)]">
          <ImagePlus className="h-4 w-4" />
          <input
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) void addImage(file);
            }}
          />
        </label>
        <Button variant="ghost" size="icon" onClick={addShape} title="Add shape">
          ▢
        </Button>
        <Button variant="ghost" size="icon" onClick={duplicateActive} title="Duplicate">
          <Copy className="h-4 w-4" />
        </Button>
        <Button variant="ghost" size="icon" onClick={toggleLock} title="Lock / Unlock">
          <Lock className="h-4 w-4" />
        </Button>
        <Button variant="ghost" size="icon" onClick={() => align('left')} title="Align left">
          <AlignLeft className="h-4 w-4" />
        </Button>
        <Button variant="ghost" size="icon" onClick={() => align('center')} title="Align center">
          <AlignCenter className="h-4 w-4" />
        </Button>
        <Button variant="ghost" size="icon" onClick={() => align('right')} title="Align right">
          <AlignRight className="h-4 w-4" />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setZoom(Math.max(0.25, zoom - 0.1))}
          title="Zoom out"
        >
          <ZoomOut className="h-4 w-4" />
        </Button>
        <span className="px-1 text-xs text-[var(--muted)]">{Math.round(zoom * 100)}%</span>
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setZoom(Math.min(1.5, zoom + 0.1))}
          title="Zoom in"
        >
          <ZoomIn className="h-4 w-4" />
        </Button>
        <Button variant="secondary" onClick={onSave} disabled={saving}>
          <Save className="h-4 w-4" />
          {saving ? 'Saving…' : 'Save'}
        </Button>
        <Button onClick={onExport}>
          <Download className="h-4 w-4" />
          Export
        </Button>
      </div>
    </div>
  );
}
