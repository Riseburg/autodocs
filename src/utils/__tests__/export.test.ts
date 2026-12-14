import { describe, expect, it } from 'vitest';
import { computeStitchLayout, sanitizeFilename } from '../export';

describe('export utils', () => {
  it('sanitizes filenames cleanly', () => {
    expect(sanitizeFilename('Tuition Statement (Fall)')).toBe('Tuition_Statement_Fall');
    expect(sanitizeFilename('  Student ID: Front  ')).toBe('Student_ID_Front');
  });

  it('computes horizontal stitch layout with exact gap spacing', () => {
    const layout = computeStitchLayout(
      [
        { width: 816, height: 1056 },
        { width: 540, height: 340 },
      ],
      'horizontal',
      32,
    );

    expect(layout.canvasWidth).toBe(816 + 32 + 540);
    expect(layout.canvasHeight).toBe(1056);
    expect(layout.positions[0]).toEqual({ x: 0, y: 0, width: 816, height: 1056 });
    expect(layout.positions[1]).toEqual({ x: 848, y: 0, width: 540, height: 340 });
  });

  it('computes grid stitch layout wrapping 2 columns per row', () => {
    const layout = computeStitchLayout(
      [
        { width: 400, height: 500 },
        { width: 400, height: 600 },
        { width: 400, height: 300 },
      ],
      'grid',
      24,
    );

    expect(layout.canvasWidth).toBe(400 + 24 + 400);
    expect(layout.canvasHeight).toBe(600 + 24 + 300);
    expect(layout.positions[2]).toEqual({ x: 0, y: 624, width: 400, height: 300 });
  });
});
