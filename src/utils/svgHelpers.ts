import type { SealStyle } from '../types/document';

function hashString(input: string): number {
  let hash = 2166136261;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

export function generateBarcodeBars(value: string): number[] {
  const text = value.trim() || 'UNIV-00000';
  const bars: number[] = [2, 1, 1, 2]; // start guard
  for (let i = 0; i < text.length; i++) {
    const code = text.charCodeAt(i);
    const h = hashString(`${text}:${i}:${code}`);
    bars.push(((h >> 0) & 3) + 1);
    bars.push(((h >> 2) & 1) + 1);
    bars.push(((h >> 4) & 2) + 1);
    bars.push(((h >> 6) & 1) + 1);
  }
  bars.push(2, 1, 1, 2); // stop guard
  return bars;
}

function isFinderModule(r: number, c: number, size: number): boolean | null {
  const checkCorner = (top: number, left: number): boolean | null => {
    const dr = r - top;
    const dc = c - left;
    if (dr < 0 || dr > 6 || dc < 0 || dc > 6) return null;
    if (dr === 0 || dr === 6 || dc === 0 || dc === 6) return true;
    if (dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4) return true;
    return false;
  };

  return (
    checkCorner(0, 0) ??
    checkCorner(0, size - 7) ??
    checkCorner(size - 7, 0)
  );
}

export function generateQrMatrix(value: string, size = 21): boolean[][] {
  const seedBase = hashString(value || 'verify');
  const matrix: boolean[][] = [];
  for (let r = 0; r < size; r++) {
    const row: boolean[] = [];
    for (let c = 0; c < size; c++) {
      const finder = isFinderModule(r, c, size);
      if (finder !== null) {
        row.push(finder);
        continue;
      }
      // Quiet separator around finders
      if (
        (r === 7 && (c <= 7 || c >= size - 8)) ||
        (c === 7 && (r <= 7 || r >= size - 8)) ||
        (r === size - 8 && c <= 7) ||
        (c === size - 8 && r <= 7)
      ) {
        row.push(false);
        continue;
      }
      const cellHash = hashString(`${seedBase}:${r}:${c}`);
      row.push((cellHash & 1) === 1);
    }
    matrix.push(row);
  }
  return matrix;
}

export function getSealPalette(
  style: SealStyle,
  brandColor = '#1e3a8a',
): { stroke: string; fill: string; text: string } | null {
  switch (style) {
    case 'brand':
      return {
        stroke: brandColor,
        fill: `${brandColor}14`,
        text: brandColor,
      };
    case 'red':
      return { stroke: '#b91c1c', fill: 'rgba(185, 28, 28, 0.08)', text: '#991b1b' };
    case 'navy':
      return { stroke: '#1e3a8a', fill: 'rgba(30, 58, 138, 0.08)', text: '#1e3a8a' };
    case 'gold':
      return { stroke: '#b45309', fill: 'rgba(180, 83, 9, 0.10)', text: '#92400e' };
    case 'none':
      return null;
  }
}
