'use client';

import { useEffect, useRef } from 'react';
import { Canvas } from 'fabric';
import { enableSnapGuides, hydrateCanvas } from '@/lib/editor/load-canvas';
import { useEditorStore } from '@/stores/editor-store';
import type { PosterCanvas } from '@/types';

const BASE_WIDTH = 1080;
const BASE_HEIGHT = 1350;

export function EditorCanvas({
  initialData,
  onReady,
}: {
  initialData: PosterCanvas;
  onReady?: () => void;
}) {
  const canvasEl = useRef<HTMLCanvasElement>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const setCanvas = useEditorStore((s) => s.setCanvas);
  const setSelectedIds = useEditorStore((s) => s.setSelectedIds);
  const pushHistory = useEditorStore((s) => s.pushHistory);
  const zoom = useEditorStore((s) => s.zoom);

  useEffect(() => {
    if (!canvasEl.current) return;

    const canvas = new Canvas(canvasEl.current, {
      preserveObjectStacking: true,
      selection: true,
      backgroundColor: initialData.backgroundColor,
      width: initialData.width || BASE_WIDTH,
      height: initialData.height || BASE_HEIGHT,
    });

    setCanvas(canvas);
    enableSnapGuides(canvas);

    const onSelection = () => {
      const active = canvas.getActiveObjects();
      setSelectedIds(
        active.map((obj) => {
          const data = obj.get('data') as { id?: string } | undefined;
          return data?.id ?? '';
        }),
      );
    };

    const onModified = () => {
      pushHistory();
    };

    canvas.on('selection:created', onSelection);
    canvas.on('selection:updated', onSelection);
    canvas.on('selection:cleared', () => setSelectedIds([]));
    canvas.on('object:modified', onModified);

    void hydrateCanvas(canvas, initialData).then(() => {
      pushHistory();
      onReady?.();
    });

    return () => {
      canvas.dispose();
      setCanvas(null);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!wrapperRef.current) return;
    wrapperRef.current.style.width = `${BASE_WIDTH * zoom}px`;
    wrapperRef.current.style.height = `${BASE_HEIGHT * zoom}px`;

    const canvas = useEditorStore.getState().canvas;
    if (!canvas) return;
    canvas.setZoom(zoom);
    canvas.setDimensions({
      width: BASE_WIDTH * zoom,
      height: BASE_HEIGHT * zoom,
    });
    // Keep logical coords at design size
    canvas.setViewportTransform([zoom, 0, 0, zoom, 0, 0]);
    canvas.requestRenderAll();
  }, [zoom]);

  return (
    <div className="flex flex-1 items-start justify-center overflow-auto bg-[#0a1018] p-6">
      <div
        ref={wrapperRef}
        className="origin-top-left shadow-2xl ring-1 ring-white/10"
        style={{ width: BASE_WIDTH * zoom, height: BASE_HEIGHT * zoom }}
      >
        <canvas ref={canvasEl} />
      </div>
    </div>
  );
}
