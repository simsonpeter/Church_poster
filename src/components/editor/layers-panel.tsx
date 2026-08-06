'use client';

import { Eye, EyeOff, Lock, Unlock } from 'lucide-react';
import { useEditorStore } from '@/stores/editor-store';
import { Button } from '@/components/ui/button';

export function LayersPanel() {
  const canvas = useEditorStore((s) => s.canvas);
  const pushHistory = useEditorStore((s) => s.pushHistory);
  const selectedIds = useEditorStore((s) => s.selectedIds);

  const objects = [...(canvas?.getObjects() ?? [])].reverse();

  return (
    <div className="space-y-2 p-4">
      <h3 className="font-[family-name:var(--font-display)] text-lg">Layers</h3>
      {objects.length === 0 && (
        <p className="text-sm text-[var(--muted)]">No layers yet.</p>
      )}
      <div className="space-y-1">
        {objects.map((obj, index) => {
          const data = (obj.get('data') as { id?: string; name?: string; locked?: boolean }) ?? {};
          const selected = data.id ? selectedIds.includes(data.id) : false;
          return (
            <div
              key={data.id ?? index}
              className={`flex items-center gap-2 rounded-lg px-2 py-2 text-sm ${
                selected ? 'bg-[var(--surface-3)]' : 'bg-[var(--surface-2)]'
              }`}
            >
              <button
                type="button"
                className="min-w-0 flex-1 truncate text-left"
                onClick={() => {
                  canvas?.setActiveObject(obj);
                  canvas?.requestRenderAll();
                }}
              >
                {data.name ?? obj.type}
              </button>
              <Button
                size="icon"
                variant="ghost"
                className="h-8 w-8"
                onClick={() => {
                  obj.set({ visible: !obj.visible });
                  canvas?.requestRenderAll();
                  pushHistory();
                }}
              >
                {obj.visible === false ? (
                  <EyeOff className="h-3.5 w-3.5" />
                ) : (
                  <Eye className="h-3.5 w-3.5" />
                )}
              </Button>
              <Button
                size="icon"
                variant="ghost"
                className="h-8 w-8"
                onClick={() => {
                  const locked = !data.locked;
                  obj.set({
                    selectable: !locked,
                    evented: !locked,
                  });
                  obj.set('data', { ...data, locked });
                  canvas?.requestRenderAll();
                  pushHistory();
                }}
              >
                {data.locked ? (
                  <Lock className="h-3.5 w-3.5" />
                ) : (
                  <Unlock className="h-3.5 w-3.5" />
                )}
              </Button>
            </div>
          );
        })}
      </div>
      <div className="flex gap-2 pt-2">
        <Button
          size="sm"
          variant="secondary"
          className="flex-1"
          onClick={() => {
            const active = canvas?.getActiveObject();
            if (!active || !canvas) return;
            canvas.bringObjectForward(active);
            canvas.requestRenderAll();
            pushHistory();
          }}
        >
          Forward
        </Button>
        <Button
          size="sm"
          variant="secondary"
          className="flex-1"
          onClick={() => {
            const active = canvas?.getActiveObject();
            if (!active || !canvas) return;
            canvas.sendObjectBackwards(active);
            canvas.requestRenderAll();
            pushHistory();
          }}
        >
          Backward
        </Button>
      </div>
    </div>
  );
}
