export type SealMode = 'stamp' | 'outline';

export interface SealProcessOptions {
  mode?: SealMode;
  cropEmblem?: boolean;
  ring?: boolean;
  transparent?: boolean;
  alphaThreshold?: number;
  upscaleFactor?: number;
  inkColor?: [number, number, number];
}

export interface RgbaImage {
  data: Uint8ClampedArray;
  width: number;
  height: number;
}

export interface CropRect {
  x: number;
  y: number;
  width: number;
  height: number;
}

/**
 * Strips semi-transparent drop-shadow artifacts (alpha <= threshold)
 * so shadows do not turn into dark halos during thresholding.
 */
export function stripDropShadowAlpha(
  data: Uint8ClampedArray,
  alphaThreshold = 180,
): Uint8ClampedArray {
  const out = new Uint8ClampedArray(data);
  for (let i = 0; i < out.length; i += 4) {
    if (out[i + 3] <= alphaThreshold) {
      out[i] = 255;
      out[i + 1] = 255;
      out[i + 2] = 255;
      out[i + 3] = 0;
    } else {
      out[i + 3] = 255;
    }
  }
  return out;
}

/**
 * Finds the tight bounding box of non-transparent pixels, and for wide logos
 * (width > 1.35 * height), isolates the left crest/emblem before the first gap.
 */
export function detectEmblemCrop(
  data: Uint8ClampedArray,
  width: number,
  height: number,
  cropEmblem = true,
  padding = 4,
): CropRect {
  let minX = width;
  let minY = height;
  let maxX = -1;
  let maxY = -1;

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const a = data[(y * width + x) * 4 + 3];
      if (a > 0) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }

  if (maxX < minX || maxY < minY) {
    return { x: 0, y: 0, width, height };
  }

  let boxW = maxX - minX + 1;
  const boxH = maxY - minY + 1;

  if (cropEmblem && boxW > boxH * 1.35) {
    const colCounts = new Uint32Array(boxW);
    for (let x = 0; x < boxW; x++) {
      let count = 0;
      for (let y = minY; y <= maxY; y++) {
        if (data[(y * width + (minX + x)) * 4 + 3] > 0) count++;
      }
      colCounts[x] = count;
    }

    const minEmblemWidth = Math.max(8, Math.round(boxH * 0.45));
    const maxEmblemWidth = Math.min(boxW, Math.round(boxH * 1.25));
    let gapStart = -1;
    let gapLen = 0;
    const requiredGap = Math.max(3, Math.round(boxH * 0.06));

    for (let x = minEmblemWidth; x < maxEmblemWidth; x++) {
      if (colCounts[x] <= 1) {
        if (gapStart === -1) gapStart = x;
        gapLen++;
        if (gapLen >= requiredGap) {
          maxX = minX + gapStart - 1;
          boxW = maxX - minX + 1;
          break;
        }
      } else {
        gapStart = -1;
        gapLen = 0;
      }
    }
  }

  const x0 = Math.max(0, minX - padding);
  const y0 = Math.max(0, minY - padding);
  const x1 = Math.min(width - 1, maxX + padding);
  const y1 = Math.min(height - 1, maxY + padding);
  return {
    x: x0,
    y: y0,
    width: x1 - x0 + 1,
    height: y1 - y0 + 1,
  };
}

export function cropRgba(image: RgbaImage, rect: CropRect): RgbaImage {
  const out = new Uint8ClampedArray(rect.width * rect.height * 4);
  for (let y = 0; y < rect.height; y++) {
    const srcOffset = ((rect.y + y) * image.width + rect.x) * 4;
    const dstOffset = y * rect.width * 4;
    out.set(image.data.subarray(srcOffset, srcOffset + rect.width * 4), dstOffset);
  }
  return { data: out, width: rect.width, height: rect.height };
}

function lanczosKernel(x: number, a = 3): number {
  if (x === 0) return 1;
  if (Math.abs(x) >= a) return 0;
  const px = Math.PI * x;
  return (a * Math.sin(px) * Math.sin(px / a)) / (px * px);
}

/**
 * Separable Lanczos-3 upscaling for crisp edges before thresholding.
 */
export function lanczosUpscale(image: RgbaImage, scale: number): RgbaImage {
  if (scale <= 1) return image;
  const dstW = Math.max(1, Math.round(image.width * scale));
  const dstH = Math.max(1, Math.round(image.height * scale));
  const temp = new Float32Array(dstW * image.height * 4);
  const out = new Uint8ClampedArray(dstW * dstH * 4);
  const a = 3;

  for (let y = 0; y < image.height; y++) {
    for (let x = 0; x < dstW; x++) {
      const srcX = (x + 0.5) / scale - 0.5;
      const xStart = Math.max(0, Math.floor(srcX - a + 1));
      const xEnd = Math.min(image.width - 1, Math.floor(srcX + a));
      let r = 0, g = 0, b = 0, al = 0, wSum = 0;
      for (let sx = xStart; sx <= xEnd; sx++) {
        const w = lanczosKernel(srcX - sx, a);
        const idx = (y * image.width + sx) * 4;
        r += image.data[idx] * w;
        g += image.data[idx + 1] * w;
        b += image.data[idx + 2] * w;
        al += image.data[idx + 3] * w;
        wSum += w;
      }
      const dIdx = (y * dstW + x) * 4;
      const inv = wSum > 0 ? 1 / wSum : 1;
      temp[dIdx] = r * inv;
      temp[dIdx + 1] = g * inv;
      temp[dIdx + 2] = b * inv;
      temp[dIdx + 3] = al * inv;
    }
  }

  for (let y = 0; y < dstH; y++) {
    const srcY = (y + 0.5) / scale - 0.5;
    const yStart = Math.max(0, Math.floor(srcY - a + 1));
    const yEnd = Math.min(image.height - 1, Math.floor(srcY + a));
    for (let x = 0; x < dstW; x++) {
      let r = 0, g = 0, b = 0, al = 0, wSum = 0;
      for (let sy = yStart; sy <= yEnd; sy++) {
        const w = lanczosKernel(srcY - sy, a);
        const idx = (sy * dstW + x) * 4;
        r += temp[idx] * w;
        g += temp[idx + 1] * w;
        b += temp[idx + 2] * w;
        al += temp[idx + 3] * w;
        wSum += w;
      }
      const dIdx = (y * dstW + x) * 4;
      const inv = wSum > 0 ? 1 / wSum : 1;
      out[dIdx] = Math.max(0, Math.min(255, Math.round(r * inv)));
      out[dIdx + 1] = Math.max(0, Math.min(255, Math.round(g * inv)));
      out[dIdx + 2] = Math.max(0, Math.min(255, Math.round(b * inv)));
      out[dIdx + 3] = Math.max(0, Math.min(255, Math.round(al * inv)));
    }
  }

  return { data: out, width: dstW, height: dstH };
}

function rgbToLabLightness(r: number, g: number, b: number): number {
  const toLin = (c: number) => {
    const s = c / 255;
    return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  const y = 0.2126 * toLin(r) + 0.7152 * toLin(g) + 0.0722 * toLin(b);
  const fy = y > 0.008856 ? Math.cbrt(y) : 7.787 * y + 16 / 116;
  const L = 116 * fy - 16; // 0..100
  return Math.max(0, Math.min(255, Math.round((L / 100) * 255)));
}

/**
 * Converts RGBA to LAB lightness and applies CLAHE (Contrast Limited Adaptive
 * Histogram Equalization) so fine internal details remain legible.
 */
export function enhanceLocalContrastLabClahe(
  image: RgbaImage,
  clipLimit = 2.2,
  gridSize = 8,
): Uint8Array {
  const { data, width, height } = image;
  const gray = new Uint8Array(width * height);
  for (let i = 0; i < width * height; i++) {
    const idx = i * 4;
    if (data[idx + 3] === 0) {
      gray[i] = 255;
    } else {
      gray[i] = rgbToLabLightness(data[idx], data[idx + 1], data[idx + 2]);
    }
  }

  const tilesX = Math.max(1, Math.min(gridSize, Math.floor(width / 16)));
  const tilesY = Math.max(1, Math.min(gridSize, Math.floor(height / 16)));
  if (tilesX <= 1 || tilesY <= 1) return gray;

  const tileW = width / tilesX;
  const tileH = height / tilesY;
  const cdfs: Uint8Array[] = [];

  for (let ty = 0; ty < tilesY; ty++) {
    for (let tx = 0; tx < tilesX; tx++) {
      const x0 = Math.floor(tx * tileW);
      const y0 = Math.floor(ty * tileH);
      const x1 = Math.min(width, Math.floor((tx + 1) * tileW));
      const y1 = Math.min(height, Math.floor((ty + 1) * tileH));
      const hist = new Uint32Array(256);
      let count = 0;
      for (let y = y0; y < y1; y++) {
        for (let x = x0; x < x1; x++) {
          hist[gray[y * width + x]]++;
          count++;
        }
      }
      const limit = Math.max(1, Math.round((clipLimit * count) / 256));
      let excess = 0;
      for (let b = 0; b < 256; b++) {
        if (hist[b] > limit) {
          excess += hist[b] - limit;
          hist[b] = limit;
        }
      }
      const add = Math.floor(excess / 256);
      for (let b = 0; b < 256; b++) hist[b] += add;

      const cdf = new Uint8Array(256);
      let sum = 0;
      const total = count || 1;
      for (let b = 0; b < 256; b++) {
        sum += hist[b];
        cdf[b] = Math.min(255, Math.round((sum / total) * 255));
      }
      cdfs.push(cdf);
    }
  }

  const out = new Uint8Array(width * height);
  for (let y = 0; y < height; y++) {
    const gy = (y + 0.5) / tileH - 0.5;
    const ty0 = Math.max(0, Math.min(tilesY - 1, Math.floor(gy)));
    const ty1 = Math.max(0, Math.min(tilesY - 1, ty0 + 1));
    const fy = Math.max(0, Math.min(1, gy - ty0));

    for (let x = 0; x < width; x++) {
      const idx = y * width + x;
      if (data[idx * 4 + 3] === 0) {
        out[idx] = 255;
        continue;
      }
      const val = gray[idx];
      const gx = (x + 0.5) / tileW - 0.5;
      const tx0 = Math.max(0, Math.min(tilesX - 1, Math.floor(gx)));
      const tx1 = Math.max(0, Math.min(tilesX - 1, tx0 + 1));
      const fx = Math.max(0, Math.min(1, gx - tx0));

      const c00 = cdfs[ty0 * tilesX + tx0][val];
      const c10 = cdfs[ty0 * tilesX + tx1][val];
      const c01 = cdfs[ty1 * tilesX + tx0][val];
      const c11 = cdfs[ty1 * tilesX + tx1][val];

      const top = c00 * (1 - fx) + c10 * fx;
      const bot = c01 * (1 - fx) + c11 * fx;
      out[idx] = Math.round(top * (1 - fy) + bot * fy);
    }
  }
  return out;
}

function otsuThreshold(gray: Uint8Array, alphaMask: Uint8ClampedArray): number {
  const hist = new Uint32Array(256);
  let total = 0;
  for (let i = 0; i < gray.length; i++) {
    if (alphaMask[i * 4 + 3] === 0) continue;
    hist[gray[i]]++;
    total++;
  }
  if (total === 0) return 128;

  let sum = 0;
  for (let t = 0; t < 256; t++) sum += t * hist[t];

  let sumB = 0;
  let wB = 0;
  let maxVar = -1;
  let threshold = 128;

  for (let t = 0; t < 256; t++) {
    wB += hist[t];
    if (wB === 0) continue;
    const wF = total - wB;
    if (wF === 0) break;
    sumB += t * hist[t];
    const mB = sumB / wB;
    const mF = (sum - sumB) / wF;
    const between = wB * wF * (mB - mF) ** 2;
    if (between > maxVar) {
      maxVar = between;
      threshold = t;
    }
  }
  return threshold;
}

/**
 * Removes isolated speckle components smaller than minArea pixels.
 */
export function removeSpeckles(
  mask: Uint8Array,
  width: number,
  height: number,
  minArea = 6,
): Uint8Array {
  const out = new Uint8Array(mask);
  const visited = new Uint8Array(width * height);
  const queue = new Int32Array(width * height);

  for (let i = 0; i < width * height; i++) {
    if (out[i] === 0 || visited[i]) continue;
    let head = 0;
    let tail = 0;
    queue[tail++] = i;
    visited[i] = 1;

    while (head < tail) {
      const curr = queue[head++];
      const cx = curr % width;
      const cy = (curr - cx) / width;
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          if (dx === 0 && dy === 0) continue;
          const nx = cx + dx;
          const ny = cy + dy;
          if (nx < 0 || nx >= width || ny < 0 || ny >= height) continue;
          const nIdx = ny * width + nx;
          if (out[nIdx] === 1 && !visited[nIdx]) {
            visited[nIdx] = 1;
            queue[tail++] = nIdx;
          }
        }
      }
    }

    if (tail < minArea) {
      for (let k = 0; k < tail; k++) {
        out[queue[k]] = 0;
      }
    }
  }
  return out;
}

/**
 * Single-pass Sobel + Non-Maximum Suppression for clean 1px line art.
 */
export function extractOutline(
  gray: Uint8Array,
  width: number,
  height: number,
): Uint8Array {
  const mag = new Float32Array(width * height);
  const dir = new Uint8Array(width * height);

  for (let y = 1; y < height - 1; y++) {
    for (let x = 1; x < width - 1; x++) {
      const idx = y * width + x;
      const gx =
        -gray[(y - 1) * width + (x - 1)] +
        gray[(y - 1) * width + (x + 1)] -
        2 * gray[y * width + (x - 1)] +
        2 * gray[y * width + (x + 1)] -
        gray[(y + 1) * width + (x - 1)] +
        gray[(y + 1) * width + (x + 1)];
      const gy =
        -gray[(y - 1) * width + (x - 1)] -
        2 * gray[(y - 1) * width + x] -
        gray[(y - 1) * width + (x + 1)] +
        gray[(y + 1) * width + (x - 1)] +
        2 * gray[(y + 1) * width + x] +
        gray[(y + 1) * width + (x + 1)];
      mag[idx] = Math.hypot(gx, gy);
      const angle = ((Math.atan2(gy, gx) * 180) / Math.PI + 180) % 180;
      dir[idx] =
        angle < 22.5 || angle >= 157.5
          ? 0
          : angle < 67.5
            ? 1
            : angle < 112.5
              ? 2
              : 3;
    }
  }

  const out = new Uint8Array(width * height);
  const edgeThreshold = 70;
  for (let y = 1; y < height - 1; y++) {
    for (let x = 1; x < width - 1; x++) {
      const idx = y * width + x;
      const m = mag[idx];
      if (m < edgeThreshold) continue;
      let m1 = 0;
      let m2 = 0;
      switch (dir[idx]) {
        case 0:
          m1 = mag[idx - 1];
          m2 = mag[idx + 1];
          break;
        case 1:
          m1 = mag[(y - 1) * width + (x + 1)];
          m2 = mag[(y + 1) * width + (x - 1)];
          break;
        case 2:
          m1 = mag[(y - 1) * width + x];
          m2 = mag[(y + 1) * width + x];
          break;
        default:
          m1 = mag[(y - 1) * width + (x - 1)];
          m2 = mag[(y + 1) * width + (x + 1)];
      }
      if (m >= m1 && m >= m2) {
        out[idx] = 1;
      }
    }
  }
  return out;
}

/**
 * Full pure-code seal processing pipeline on an RGBA image.
 */
export function processSealRgba(
  input: RgbaImage,
  options: SealProcessOptions = {},
): RgbaImage {
  const mode = options.mode ?? 'stamp';
  const cropEmblem = options.cropEmblem ?? true;
  const ring = options.ring ?? false;
  const transparent = options.transparent ?? true;
  const alphaThreshold = options.alphaThreshold ?? 180;
  const inkColor = options.inkColor ?? [30, 58, 138];

  const cleanedData = stripDropShadowAlpha(input.data, alphaThreshold);
  const rect = detectEmblemCrop(cleanedData, input.width, input.height, cropEmblem);
  const cropped = cropRgba({ data: cleanedData, width: input.width, height: input.height }, rect);

  const autoScale =
    options.upscaleFactor ??
    (Math.max(cropped.width, cropped.height) < 120 ? 3 : 2);
  const upscaled = lanczosUpscale(cropped, autoScale);
  const contrasted = enhanceLocalContrastLabClahe(upscaled);

  let mask: Uint8Array;
  if (mode === 'outline') {
    mask = extractOutline(contrasted, upscaled.width, upscaled.height);
  } else {
    const thresh = otsuThreshold(contrasted, upscaled.data);
    const rawMask = new Uint8Array(upscaled.width * upscaled.height);
    for (let i = 0; i < rawMask.length; i++) {
      if (upscaled.data[i * 4 + 3] > 0 && contrasted[i] <= thresh) {
        rawMask[i] = 1;
      }
    }
    mask = removeSpeckles(rawMask, upscaled.width, upscaled.height, 6);
  }

  const size = Math.max(upscaled.width, upscaled.height);
  const outSize = ring ? Math.round(size * 1.32) : size;
  const ox = Math.floor((outSize - upscaled.width) / 2);
  const oy = Math.floor((outSize - upscaled.height) / 2);
  const out = new Uint8ClampedArray(outSize * outSize * 4);

  if (!transparent) {
    for (let i = 0; i < out.length; i += 4) {
      out[i] = 255;
      out[i + 1] = 255;
      out[i + 2] = 255;
      out[i + 3] = 255;
    }
  }

  for (let y = 0; y < upscaled.height; y++) {
    for (let x = 0; x < upscaled.width; x++) {
      if (mask[y * upscaled.width + x] === 1) {
        const idx = ((oy + y) * outSize + (ox + x)) * 4;
        out[idx] = inkColor[0];
        out[idx + 1] = inkColor[1];
        out[idx + 2] = inkColor[2];
        out[idx + 3] = 255;
      }
    }
  }

  if (ring) {
    const cx = (outSize - 1) / 2;
    const cy = (outSize - 1) / 2;
    const outerR = outSize * 0.48;
    const innerR = outSize * 0.43;
    const strokeOuter = Math.max(2, outSize * 0.018);
    const strokeInner = Math.max(1, outSize * 0.008);

    for (let y = 0; y < outSize; y++) {
      for (let x = 0; x < outSize; x++) {
        const dist = Math.hypot(x - cx, y - cy);
        const onOuter = Math.abs(dist - outerR) <= strokeOuter;
        const onInner = Math.abs(dist - innerR) <= strokeInner;
        if (onOuter || onInner) {
          const idx = (y * outSize + x) * 4;
          out[idx] = inkColor[0];
          out[idx + 1] = inkColor[1];
          out[idx + 2] = inkColor[2];
          out[idx + 3] = 255;
        }
      }
    }
  }

  return { data: out, width: outSize, height: outSize };
}
