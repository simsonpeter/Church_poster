import {
  Canvas,
  Circle,
  FabricImage,
  IText,
  Rect,
  Shadow,
  type FabricObject,
} from 'fabric';
import type { PosterCanvas, PosterElement } from '@/types';

function applyCommon(obj: FabricObject, el: PosterElement) {
  obj.set({
    left: el.left,
    top: el.top,
    scaleX: el.scaleX ?? 1,
    scaleY: el.scaleY ?? 1,
    angle: el.angle ?? 0,
    opacity: el.opacity ?? 1,
    selectable: el.locked ? false : (el.selectable ?? true),
    evented: el.locked ? false : true,
    visible: el.visible ?? true,
    originX: el.type === 'text' ? 'center' : 'left',
    originY: el.type === 'text' ? 'top' : 'top',
  });
  obj.set('data', {
    id: el.id,
    name: el.name ?? el.type,
    locked: !!el.locked,
  });
  if (el.shadow) {
    obj.set(
      'shadow',
      new Shadow({
        color: el.shadow.color,
        blur: el.shadow.blur,
        offsetX: el.shadow.offsetX,
        offsetY: el.shadow.offsetY,
      }),
    );
  }
}

export async function hydrateCanvas(canvas: Canvas, data: PosterCanvas) {
  canvas.clear();
  canvas.setDimensions({ width: data.width, height: data.height });
  canvas.backgroundColor = data.backgroundColor;
  canvas.backgroundImage = undefined;

  for (const el of data.elements) {
    let obj: FabricObject | null = null;

    if (el.type === 'text') {
      obj = new IText(el.text ?? 'Text', {
        fontFamily: el.fontFamily ?? 'Source Sans 3',
        fontSize: el.fontSize ?? 32,
        fontWeight: el.fontWeight ?? 'normal',
        fontStyle: (el.fontStyle as 'normal' | 'italic') ?? 'normal',
        fill: el.fill ?? '#FFFFFF',
        textAlign: el.textAlign ?? 'center',
      });
    } else if (el.type === 'rect') {
      obj = new Rect({
        width: el.width ?? 100,
        height: el.height ?? 100,
        fill: el.fill ?? 'transparent',
        stroke: el.stroke,
        strokeWidth: el.strokeWidth ?? 0,
      });
    } else if (el.type === 'circle') {
      obj = new Circle({
        radius: (el.width ?? 100) / 2,
        fill: el.fill ?? '#C9A227',
        stroke: el.stroke,
        strokeWidth: el.strokeWidth ?? 0,
      });
    } else if (el.type === 'image' && el.src) {
      try {
        obj = await FabricImage.fromURL(el.src, { crossOrigin: 'anonymous' });
        if (el.width) obj.scaleToWidth(el.width);
      } catch {
        obj = null;
      }
    }

    if (!obj) continue;
    applyCommon(obj, el);
    canvas.add(obj);
  }

  canvas.requestRenderAll();
}

export function enableSnapGuides(canvas: Canvas, threshold = 8) {
  canvas.on('object:moving', (e) => {
    const obj = e.target;
    if (!obj) return;
    const canvasWidth = canvas.getWidth();
    const canvasHeight = canvas.getHeight();
    const bound = obj.getBoundingRect();

    const centerX = canvasWidth / 2;
    const centerY = canvasHeight / 2;
    const objCenterX = bound.left + bound.width / 2;
    const objCenterY = bound.top + bound.height / 2;

    if (Math.abs(objCenterX - centerX) < threshold) {
      obj.set({ left: (obj.left ?? 0) + (centerX - objCenterX) });
    }
    if (Math.abs(objCenterY - centerY) < threshold) {
      obj.set({ top: (obj.top ?? 0) + (centerY - objCenterY) });
    }
    if (Math.abs(bound.left) < threshold) {
      obj.set({ left: (obj.left ?? 0) - bound.left });
    }
    if (Math.abs(bound.top) < threshold) {
      obj.set({ top: (obj.top ?? 0) - bound.top });
    }
    if (Math.abs(bound.left + bound.width - canvasWidth) < threshold) {
      obj.set({
        left: (obj.left ?? 0) + (canvasWidth - (bound.left + bound.width)),
      });
    }
    if (Math.abs(bound.top + bound.height - canvasHeight) < threshold) {
      obj.set({
        top: (obj.top ?? 0) + (canvasHeight - (bound.top + bound.height)),
      });
    }
  });
}
