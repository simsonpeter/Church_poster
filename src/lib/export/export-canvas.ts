import type { Canvas } from 'fabric';
import { jsPDF } from 'jspdf';
import type { ExportFormat, ExportPreset } from '@/types';
import { EXPORT_PRESETS } from '@/types';

function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export async function exportCanvas(
  canvas: Canvas,
  options: {
    format: ExportFormat;
    preset: ExportPreset;
    filename?: string;
  },
) {
  const preset = EXPORT_PRESETS[options.preset];
  const originalWidth = canvas.getWidth();
  const originalHeight = canvas.getHeight();
  const multiplier =
    options.preset === 'high-res'
      ? 2
      : Math.min(preset.width / originalWidth, preset.height / originalHeight) || 1;

  const dataUrl = canvas.toDataURL({
    format: options.format === 'jpg' ? 'jpeg' : 'png',
    quality: 0.95,
    multiplier: Math.max(multiplier, 1),
  });

  const baseName = options.filename ?? 'church-poster';

  if (options.format === 'pdf') {
    const img = new Image();
    await new Promise<void>((resolve, reject) => {
      img.onload = () => resolve();
      img.onerror = reject;
      img.src = dataUrl;
    });

    const orientation = img.width >= img.height ? 'landscape' : 'portrait';
    const pdf = new jsPDF({
      orientation,
      unit: 'px',
      format: [img.width, img.height],
    });
    pdf.addImage(dataUrl, 'PNG', 0, 0, img.width, img.height);
    pdf.save(`${baseName}.pdf`);
    return;
  }

  const res = await fetch(dataUrl);
  const blob = await res.blob();
  downloadBlob(blob, `${baseName}.${options.format === 'jpg' ? 'jpg' : 'png'}`);
}

export function getExportPreviewSize(preset: ExportPreset) {
  return EXPORT_PRESETS[preset];
}
