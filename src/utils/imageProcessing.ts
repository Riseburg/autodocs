export interface ImageProcessOptions {
  maxDimension: number;
  stripWhiteBackground?: boolean;
}

/**
 * Strips near-white background pixels in-place from RGBA image data
 * so photographed/scanned signatures blend cleanly onto any card background.
 */
export function stripNearWhitePixels(data: Uint8ClampedArray): void {
  for (let i = 0; i < data.length; i += 4) {
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];
    const a = data[i + 3];
    if (a === 0) continue;

    if (r >= 235 && g >= 235 && b >= 235) {
      data[i + 3] = 0;
    } else if (r >= 205 && g >= 205 && b >= 205) {
      const avg = (r + g + b) / 3;
      const factor = Math.max(0, (235 - avg) / 30);
      data[i + 3] = Math.round(a * factor);
    }
  }
}

export function computeScaledDimensions(
  width: number,
  height: number,
  maxDimension: number,
): { width: number; height: number } {
  if (width <= maxDimension && height <= maxDimension) {
    return { width, height };
  }
  const ratio = Math.min(maxDimension / width, maxDimension / height);
  return {
    width: Math.max(1, Math.round(width * ratio)),
    height: Math.max(1, Math.round(height * ratio)),
  };
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Failed to read file as data URL'));
      }
    };
    reader.onerror = () => reject(reader.error ?? new Error('File read error'));
    reader.readAsDataURL(file);
  });
}

export async function processUploadedImage(
  file: File,
  options: ImageProcessOptions,
): Promise<string> {
  const rawDataUrl = await readFileAsDataUrl(file);
  if (file.type === 'image/svg+xml') {
    return rawDataUrl;
  }

  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const { width, height } = computeScaledDimensions(
        img.naturalWidth || 512,
        img.naturalHeight || 512,
        options.maxDimension,
      );
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve(rawDataUrl);
        return;
      }

      ctx.drawImage(img, 0, 0, width, height);
      if (options.stripWhiteBackground) {
        const imgData = ctx.getImageData(0, 0, width, height);
        stripNearWhitePixels(imgData.data);
        ctx.putImageData(imgData, 0, 0);
      }
      resolve(canvas.toDataURL('image/png'));
    };
    img.onerror = () => resolve(rawDataUrl);
    img.src = rawDataUrl;
  });
}
