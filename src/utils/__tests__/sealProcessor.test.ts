import { describe, expect, it } from 'vitest';
import {
  detectEmblemCrop,
  lanczosUpscale,
  processSealRgba,
  stripDropShadowAlpha,
} from '../sealProcessor';

describe('sealProcessor', () => {
  it('strips semi-transparent drop-shadow pixels (alpha <= 180)', () => {
    const data = new Uint8ClampedArray([
      10, 20, 30, 120, // drop-shadow -> stripped
      10, 20, 30, 180, // boundary -> stripped
      10, 20, 30, 220, // opaque -> kept at 255
    ]);
    const cleaned = stripDropShadowAlpha(data, 180);
    expect(cleaned[3]).toBe(0);
    expect(cleaned[7]).toBe(0);
    expect(cleaned[11]).toBe(255);
  });

  it('isolates left emblem on wide logos when cropEmblem is true', () => {
    const w = 100;
    const h = 30;
    const data = new Uint8ClampedArray(w * h * 4);
    // Left crest: x 5..25, y 5..25
    for (let y = 5; y < 25; y++) {
      for (let x = 5; x < 25; x++) {
        const idx = (y * w + x) * 4;
        data[idx] = 0;
        data[idx + 1] = 40;
        data[idx + 2] = 90;
        data[idx + 3] = 255;
      }
    }
    // Gap: x 25..35, then side text: x 35..95
    for (let y = 10; y < 20; y++) {
      for (let x = 35; x < 95; x++) {
        const idx = (y * w + x) * 4;
        data[idx] = 0;
        data[idx + 1] = 40;
        data[idx + 2] = 90;
        data[idx + 3] = 255;
      }
    }

    const cropped = detectEmblemCrop(data, w, h, true, 2);
    expect(cropped.width).toBeLessThan(40);

    const full = detectEmblemCrop(data, w, h, false, 2);
    expect(full.width).toBeGreaterThan(85);
  });

  it('upscales with Lanczos and produces stamp & outline seals with optional ring', () => {
    const w = 24;
    const h = 24;
    const data = new Uint8ClampedArray(w * h * 4);
    for (let y = 4; y < 20; y++) {
      for (let x = 4; x < 20; x++) {
        const idx = (y * w + x) * 4;
        data[idx] = 15;
        data[idx + 1] = 35;
        data[idx + 2] = 90;
        data[idx + 3] = 255;
      }
    }

    const up = lanczosUpscale({ data, width: w, height: h }, 3);
    expect(up.width).toBe(72);
    expect(up.height).toBe(72);

    const stamp = processSealRgba(
      { data, width: w, height: h },
      { mode: 'stamp', ring: true, transparent: true, upscaleFactor: 2 },
    );
    expect(stamp.width).toBeGreaterThan(48);
    expect(stamp.data.some((_, idx) => idx % 4 === 3 && stamp.data[idx] === 255)).toBe(true);

    const outline = processSealRgba(
      { data, width: w, height: h },
      { mode: 'outline', ring: false, transparent: true, upscaleFactor: 2 },
    );
    expect(outline.width).toBe(48);
    expect(outline.data.some((_, idx) => idx % 4 === 3 && outline.data[idx] === 255)).toBe(true);
  });
});
