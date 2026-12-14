import { toPng } from 'html-to-image';
import { jsPDF } from 'jspdf';
import JSZip from 'jszip';

export function sanitizeFilename(name: string): string {
  return name
    .trim()
    .replace(/[^a-zA-Z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '');
}

export function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function downloadDataUrl(dataUrl: string, filename: string): void {
  const a = document.createElement('a');
  a.href = dataUrl;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
}

export interface StitchRect {
  width: number;
  height: number;
}

export interface StitchPosition {
  x: number;
  y: number;
  width: number;
  height: number;
}

export function computeStitchLayout(
  rects: StitchRect[],
  mode: 'grid' | 'horizontal',
  gap = 32,
): {
  canvasWidth: number;
  canvasHeight: number;
  positions: StitchPosition[];
} {
  if (rects.length === 0) {
    return { canvasWidth: 0, canvasHeight: 0, positions: [] };
  }

  if (mode === 'horizontal') {
    let x = 0;
    let maxHeight = 0;
    const positions: StitchPosition[] = rects.map((rect, idx) => {
      const pos = { x, y: 0, width: rect.width, height: rect.height };
      x += rect.width + (idx < rects.length - 1 ? gap : 0);
      maxHeight = Math.max(maxHeight, rect.height);
      return pos;
    });
    return { canvasWidth: x, canvasHeight: maxHeight, positions };
  }

  // Grid: 2 columns per row
  const cols = 2;
  const positions: StitchPosition[] = [];
  let currentY = 0;
  let maxCanvasWidth = 0;

  for (let i = 0; i < rects.length; i += cols) {
    const row = rects.slice(i, i + cols);
    let currentX = 0;
    let rowHeight = 0;
    row.forEach((rect, colIdx) => {
      positions.push({
        x: currentX,
        y: currentY,
        width: rect.width,
        height: rect.height,
      });
      currentX += rect.width + (colIdx < row.length - 1 ? gap : 0);
      rowHeight = Math.max(rowHeight, rect.height);
    });
    maxCanvasWidth = Math.max(maxCanvasWidth, currentX);
    currentY += rowHeight + (i + cols < rects.length ? gap : 0);
  }

  return {
    canvasWidth: maxCanvasWidth,
    canvasHeight: currentY,
    positions,
  };
}

async function renderNodeToDataUrl(
  el: HTMLElement,
  transparentBackground = false,
): Promise<string> {
  return toPng(el, {
    pixelRatio: 2,
    cacheBust: true,
    ...(transparentBackground ? {} : { backgroundColor: '#ffffff' }),
  });
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = (err) => reject(err);
    img.src = src;
  });
}

export async function exportElementAsPng(
  el: HTMLElement,
  filename: string,
  options?: { transparentBackground?: boolean },
): Promise<void> {
  const dataUrl = await renderNodeToDataUrl(el, options?.transparentBackground);
  downloadDataUrl(dataUrl, `${sanitizeFilename(filename)}.png`);
}

export async function exportStitchedPng(
  items: { el: HTMLElement; label: string }[],
  mode: 'grid' | 'horizontal',
  filename: string,
): Promise<void> {
  if (items.length === 0) return;

  const rendered = await Promise.all(
    items.map(async (item) => {
      const dataUrl = await renderNodeToDataUrl(item.el);
      const img = await loadImage(dataUrl);
      return { img, width: img.naturalWidth, height: img.naturalHeight };
    }),
  );

  const layout = computeStitchLayout(
    rendered.map((r) => ({ width: r.width, height: r.height })),
    mode,
    48,
  );

  const canvas = document.createElement('canvas');
  canvas.width = layout.canvasWidth + 96;
  canvas.height = layout.canvasHeight + 96;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Unable to acquire 2D canvas context');

  ctx.fillStyle = '#0f1117';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  rendered.forEach((item, idx) => {
    const pos = layout.positions[idx];
    ctx.drawImage(item.img, pos.x + 48, pos.y + 48, pos.width, pos.height);
  });

  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob((b) => resolve(b), 'image/png'),
  );
  if (!blob) throw new Error('Failed to encode stitched PNG');
  downloadBlob(blob, `${sanitizeFilename(filename)}.png`);
}

export async function exportZipBundle(
  items: { el: HTMLElement; filename: string }[],
  zipFilename: string,
): Promise<void> {
  if (items.length === 0) return;
  const zip = new JSZip();

  for (const item of items) {
    const dataUrl = await renderNodeToDataUrl(item.el);
    const base64 = dataUrl.split(',')[1];
    zip.file(`${sanitizeFilename(item.filename)}.png`, base64, { base64: true });
  }

  const blob = await zip.generateAsync({ type: 'blob' });
  downloadBlob(blob, `${sanitizeFilename(zipFilename)}.zip`);
}

function getPdfPageSpec(isIdCard: boolean): {
  orientation: 'portrait' | 'landscape';
  widthPt: number;
  heightPt: number;
} {
  if (isIdCard) {
    // CR80 3.375" x 2.125" in points (72 pt/in)
    return { orientation: 'landscape', widthPt: 243, heightPt: 153 };
  }
  // US Letter 8.5" x 11" in points
  return { orientation: 'portrait', widthPt: 612, heightPt: 792 };
}

export async function exportElementAsPdf(
  el: HTMLElement,
  filename: string,
  options?: { isIdCard?: boolean },
): Promise<void> {
  const isIdCard = options?.isIdCard ?? false;
  const spec = getPdfPageSpec(isIdCard);
  const dataUrl = await renderNodeToDataUrl(el, false);
  const pdf = new jsPDF({
    orientation: spec.orientation,
    unit: 'pt',
    format: [spec.widthPt, spec.heightPt],
  });
  pdf.addImage(dataUrl, 'PNG', 0, 0, spec.widthPt, spec.heightPt);
  pdf.save(`${sanitizeFilename(filename)}.pdf`);
}

export async function exportBundleAsPdf(
  items: { el: HTMLElement; isIdCard: boolean }[],
  pdfFilename: string,
): Promise<void> {
  if (items.length === 0) return;

  const firstSpec = getPdfPageSpec(items[0].isIdCard);
  const pdf = new jsPDF({
    orientation: firstSpec.orientation,
    unit: 'pt',
    format: [firstSpec.widthPt, firstSpec.heightPt],
  });

  for (let i = 0; i < items.length; i++) {
    const item = items[i];
    const spec = getPdfPageSpec(item.isIdCard);
    if (i > 0) {
      pdf.addPage([spec.widthPt, spec.heightPt], spec.orientation);
    }
    const dataUrl = await renderNodeToDataUrl(item.el, false);
    pdf.addImage(dataUrl, 'PNG', 0, 0, spec.widthPt, spec.heightPt);
  }

  pdf.save(`${sanitizeFilename(pdfFilename)}.pdf`);
}
