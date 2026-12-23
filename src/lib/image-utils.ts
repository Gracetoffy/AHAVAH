import { SITE_CONFIG } from '@/config/site';
import type { GiftPhoto } from '@/types/gift';

export function validateImageFile(file: File): string | null {
  const allowed: readonly string[] = SITE_CONFIG.acceptedImageTypes;
  if (!allowed.includes(file.type)) {
    return 'Please upload a JPG, PNG, or WebP image.';
  }
  if (file.size > SITE_CONFIG.maxUploadBytes) {
    return `That photo is too large. Please pick an image under ${Math.round(
      SITE_CONFIG.maxUploadBytes / (1024 * 1024)
    )} MB.`;
  }
  return null;
}

/**
 * Compresses an uploaded image client-side so campus WiFi uploads stay fast
 * and local demo storage remains lightweight.
 */
export async function compressImageToDataUrl(
  file: File,
  maxDimension: number = SITE_CONFIG.maxCompressedDimension,
  quality = 0.82
): Promise<GiftPhoto> {
  const validationError = validateImageFile(file);
  if (validationError) {
    throw new Error(validationError);
  }

  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, maxDimension / Math.max(bitmap.width, bitmap.height));
  const width = Math.max(1, Math.round(bitmap.width * scale));
  const height = Math.max(1, Math.round(bitmap.height * scale));

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    bitmap.close();
    throw new Error('Could not process this image in your browser.');
  }

  ctx.drawImage(bitmap, 0, 0, width, height);
  bitmap.close();

  const dataUrl = canvas.toDataURL('image/jpeg', quality);
  const approximateBytes = Math.round((dataUrl.length * 3) / 4);

  return {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    src: dataUrl,
    alt: file.name.replace(/\.[^.]+$/, '') || 'Uploaded photo',
    sizeBytes: approximateBytes,
  };
}
