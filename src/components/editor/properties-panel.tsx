'use client';

import { useState } from 'react';
import type { FabricObject, IText } from 'fabric';
import { Shadow } from 'fabric';
import { useEditorStore } from '@/stores/editor-store';
import { BUILTIN_FONTS } from '@/lib/templates/fonts';
import { GRADIENT_BACKGROUNDS } from '@/lib/templates/backgrounds';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';

export function PropertiesPanel() {
  const canvas = useEditorStore((s) => s.canvas);
  const selectedIds = useEditorStore((s) => s.selectedIds);
  const pushHistory = useEditorStore((s) => s.pushHistory);
  const [version, setVersion] = useState(0);

  // selectedIds dependency keeps panel in sync with canvas selection
  void selectedIds;
  void version;

  const active = canvas?.getActiveObject() as
    | (FabricObject &
        Partial<IText> & {
          shadow?: Shadow | null;
        })
    | null
    | undefined;

  function update(mutator: () => void) {
    mutator();
    canvas?.requestRenderAll();
    pushHistory();
    setVersion((t) => t + 1);
  }

  return (
    <div className="h-full space-y-6 overflow-y-auto p-4">
      <div>
        <h3 className="font-[family-name:var(--font-display)] text-lg">Background</h3>
        <div className="mt-3 grid grid-cols-5 gap-2">
          {GRADIENT_BACKGROUNDS.map((bg) => (
            <button
              key={bg.id}
              type="button"
              title={bg.name}
              className="h-9 rounded-md ring-1 ring-white/10"
              style={{ background: bg.solid }}
              onClick={() =>
                update(() => {
                  if (!canvas) return;
                  canvas.backgroundColor = bg.solid;
                })
              }
            />
          ))}
        </div>
      </div>

      {!active ? (
        <p className="text-sm text-[var(--muted)]">Select an element to edit its properties.</p>
      ) : (
        <div className="space-y-3">
          <h3 className="font-[family-name:var(--font-display)] text-lg">Element</h3>
          <div>
            <Label>Opacity</Label>
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={active.opacity ?? 1}
              className="w-full"
              onChange={(e) => update(() => active.set({ opacity: Number(e.target.value) }))}
            />
          </div>
          {(active.type === 'i-text' || active.type === 'textbox' || active.type === 'text') && (
            <>
              <div>
                <Label>Font</Label>
                <select
                  className="h-10 w-full rounded-lg border border-[var(--border)] bg-[var(--background)] px-2 text-sm"
                  value={active.fontFamily ?? 'Source Sans 3'}
                  onChange={(e) => update(() => active.set({ fontFamily: e.target.value }))}
                >
                  {BUILTIN_FONTS.map((font) => (
                    <option key={font.id} value={font.family}>
                      {font.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <Label>Font size</Label>
                <Input
                  type="number"
                  value={active.fontSize ?? 32}
                  onChange={(e) =>
                    update(() => active.set({ fontSize: Number(e.target.value) }))
                  }
                />
              </div>
              <div>
                <Label>Color</Label>
                <Input
                  type="color"
                  value={typeof active.fill === 'string' ? active.fill : '#ffffff'}
                  onChange={(e) => update(() => active.set({ fill: e.target.value }))}
                />
              </div>
              <div className="flex gap-2">
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() =>
                    update(() =>
                      active.set({
                        fontWeight: active.fontWeight === 'bold' ? 'normal' : 'bold',
                      }),
                    )
                  }
                >
                  Bold
                </Button>
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() =>
                    update(() =>
                      active.set({
                        fontStyle: active.fontStyle === 'italic' ? 'normal' : 'italic',
                      }),
                    )
                  }
                >
                  Italic
                </Button>
              </div>
            </>
          )}

          <div>
            <Label>Shadow blur</Label>
            <input
              type="range"
              min={0}
              max={40}
              value={active.shadow?.blur ?? 0}
              className="w-full"
              onChange={(e) =>
                update(() => {
                  const blur = Number(e.target.value);
                  if (blur === 0) {
                    active.set({ shadow: null });
                    return;
                  }
                  active.set({
                    shadow: new Shadow({
                      color: active.shadow?.color ?? 'rgba(0,0,0,0.45)',
                      blur,
                      offsetX: active.shadow?.offsetX ?? 0,
                      offsetY: active.shadow?.offsetY ?? 4,
                    }),
                  });
                })
              }
            />
          </div>

          <Button
            variant="outline"
            className="w-full"
            onClick={() =>
              update(() => {
                canvas?.remove(active);
                canvas?.discardActiveObject();
              })
            }
          >
            Delete element
          </Button>
        </div>
      )}
    </div>
  );
}
