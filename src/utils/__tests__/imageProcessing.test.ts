import { describe, expect, it } from 'vitest';
import {
  computeScaledDimensions,
  stripNearWhitePixels,
} from '../imageProcessing';

describe('imageProcessing', () => {
  it('strips near-white pixels to transparent while preserving dark ink', () => {
    // Pixel 1: pure white (255,255,255,255) -> alpha 0
    // Pixel 2: dark ink (20,25,35,255) -> alpha 255
    const data = new Uint8ClampedArray([255, 255, 255, 255, 20, 25, 35, 255]);
    stripNearWhitePixels(data);

    expect(data[3]).toBe(0);
    expect(data[7]).toBe(255);
  });

  it('scales oversized dimensions proportionally within maxDimension', () => {
    expect(computeScaledDimensions(4000, 2000, 800)).toEqual({
      width: 800,
      height: 400,
    });
    expect(computeScaledDimensions(300, 400, 800)).toEqual({
      width: 300,
      height: 400,
    });
  });
});
