'use client';

import { useState } from 'react';
import { Modal } from '@/components/ui/modal';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { useEditorStore } from '@/stores/editor-store';
import { exportCanvas } from '@/lib/export/export-canvas';
import { EXPORT_PRESETS, type ExportFormat, type ExportPreset } from '@/types';

export function ExportModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const canvas = useEditorStore((s) => s.canvas);
  const posterTitle = useEditorStore((s) => s.posterTitle);
  const [format, setFormat] = useState<ExportFormat>('png');
  const [preset, setPreset] = useState<ExportPreset>('original');
  const [busy, setBusy] = useState(false);

  async function handleExport() {
    if (!canvas) return;
    setBusy(true);
    try {
      // Temporarily reset zoom for clean export
      const prevZoom = canvas.getZoom();
      canvas.setZoom(1);
      canvas.requestRenderAll();
      await exportCanvas(canvas, {
        format,
        preset,
        filename: posterTitle.toLowerCase().replace(/\s+/g, '-'),
      });
      canvas.setZoom(prevZoom);
      canvas.requestRenderAll();
      onClose();
    } finally {
      setBusy(false);
    }
  }

  return (
    <Modal open={open} onClose={onClose} title="Export poster">
      <div className="space-y-4">
        <div>
          <Label>Format</Label>
          <div className="mt-2 flex gap-2">
            {(['png', 'jpg', 'pdf'] as ExportFormat[]).map((item) => (
              <Button
                key={item}
                size="sm"
                variant={format === item ? 'primary' : 'secondary'}
                onClick={() => setFormat(item)}
              >
                {item.toUpperCase()}
              </Button>
            ))}
          </div>
        </div>
        <div>
          <Label>Size preset</Label>
          <select
            className="mt-2 h-11 w-full rounded-lg border border-[var(--border)] bg-[var(--background)] px-3 text-sm"
            value={preset}
            onChange={(e) => setPreset(e.target.value as ExportPreset)}
          >
            {(Object.keys(EXPORT_PRESETS) as ExportPreset[]).map((key) => (
              <option key={key} value={key}>
                {EXPORT_PRESETS[key].label} ({EXPORT_PRESETS[key].width}×
                {EXPORT_PRESETS[key].height})
              </option>
            ))}
          </select>
        </div>
        <div className="flex justify-end gap-2 pt-2">
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={handleExport} disabled={busy}>
            {busy ? 'Exporting…' : 'Download'}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
