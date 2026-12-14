import { describe, expect, it } from 'vitest';
import {
  generateBarcodeBars,
  generateQrMatrix,
  getSealPalette,
} from '../svgHelpers';

describe('svgHelpers', () => {
  it('generates deterministic barcode bar widths for a given value', () => {
    const barsA = generateBarcodeBars('STU-2026-8492');
    const barsB = generateBarcodeBars('STU-2026-8492');
    const barsC = generateBarcodeBars('FAC-2026-1001');

    expect(barsA.length).toBeGreaterThan(20);
    expect(barsA).toEqual(barsB);
    expect(barsA).not.toEqual(barsC);
  });

  it('generates a 21x21 QR matrix with corner finder squares', () => {
    const matrix = generateQrMatrix('https://utexas.edu/verify/123');
    expect(matrix).toHaveLength(21);
    expect(matrix[0]).toHaveLength(21);
    // Top-left finder corner
    expect(matrix[0][0]).toBe(true);
    expect(matrix[0][6]).toBe(true);
    expect(matrix[6][0]).toBe(true);
    // Top-right finder corner
    expect(matrix[0][14]).toBe(true);
    expect(matrix[0][20]).toBe(true);
  });

  it('returns seal palettes including brand color and null for none', () => {
    expect(getSealPalette('none')).toBeNull();
    expect(getSealPalette('brand', '#8c1515')?.stroke).toBe('#8c1515');
    expect(getSealPalette('red')?.stroke).toBeTruthy();
    expect(getSealPalette('navy')?.stroke).toBeTruthy();
    expect(getSealPalette('gold')?.stroke).toBeTruthy();
  });
});
