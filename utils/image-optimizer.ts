/**
 * Client-side Image Optimization Helpers
 * - Resolves thumbnail and WebP variants for list vs detail views
 * - Converts uploaded images to WebP and generates lightweight thumbnails via Canvas
 */

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';

export interface OptimizeImageOptions {
  thumbnail?: boolean;
  width?: number;
  height?: number;
  quality?: number;
}

export function isImageMimeOrName(mimeOrName?: string): boolean {
  if (!mimeOrName) return false;
  const lower = mimeOrName.toLowerCase();
  return (
    lower.startsWith('image/') ||
    /\.(png|jpe?g|webp|gif|bmp|avif)(\?.*)?$/i.test(lower)
  );
}

/**
 * Resolves an image URL to its WebP/thumbnail variant when rendering lists/avatars
 * so full-resolution originals are not fetched in list views.
 */
export function getOptimizedImageUrl(
  src?: string | null,
  options: OptimizeImageOptions = {}
): string {
  if (!src) return '';
  const { thumbnail = false, width = thumbnail ? 96 : 800, height = thumbnail ? 96 : 800, quality = 78 } = options;

  // Data/blob URLs are already local in-memory previews
  if (src.startsWith('data:') || src.startsWith('blob:')) {
    return src;
  }

  // Unsplash optimization: request WebP and exact dimensions
  if (src.includes('images.unsplash.com')) {
    try {
      const url = new URL(src);
      url.searchParams.set('w', String(width));
      url.searchParams.set('h', String(height));
      url.searchParams.set('fit', 'crop');
      url.searchParams.set('fm', 'webp');
      url.searchParams.set('q', String(quality));
      return url.toString();
    } catch {
      return src;
    }
  }

  // DiceBear avatars: switch SVG to WebP with explicit size
  if (src.includes('api.dicebear.com')) {
    try {
      const updated = src.replace('/svg', '/webp');
      const url = new URL(updated);
      url.searchParams.set('size', String(width));
      return url.toString();
    } catch {
      return src;
    }
  }

  // Pravatar / static local assets
  if (src.startsWith('/')) {
    // Local backend upload path
    if (src.startsWith('/uploads/')) {
      if (thumbnail && !src.includes('/uploads/thumbnails/')) {
        return `${API_BASE_URL}/uploads/thumbnail?src=${encodeURIComponent(src)}&w=${width}&h=${height}`;
      }
      return `${API_BASE_URL}${src}`;
    }
    return src;
  }

  // Absolute backend URL pointing to /uploads/
  if (src.includes('/uploads/') && thumbnail && !src.includes('/uploads/thumbnails/')) {
    try {
      const url = new URL(src);
      return `${url.origin}/uploads/thumbnail?src=${encodeURIComponent(url.pathname)}&w=${width}&h=${height}`;
    } catch {
      return src;
    }
  }

  return src;
}

export interface ConvertedWebPResult {
  webpFile: File;
  thumbnailFile: File;
  previewUrl: string;
  thumbnailPreviewUrl: string;
}

/**
 * Converts a browser File image to WebP and generates a square WebP thumbnail.
 */
export async function convertImageToWebP(
  file: File,
  options: {
    maxWidth?: number;
    maxHeight?: number;
    quality?: number;
    thumbnailSize?: number;
  } = {}
): Promise<ConvertedWebPResult> {
  const {
    maxWidth = 1600,
    maxHeight = 1600,
    quality = 0.82,
    thumbnailSize = 160,
  } = options;

  const objectUrl = URL.createObjectURL(file);

  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = () => reject(new Error('Failed to load image for WebP conversion'));
      image.src = objectUrl;
    });

    const scale = Math.min(1, maxWidth / img.width, maxHeight / img.height);
    const targetW = Math.max(1, Math.round(img.width * scale));
    const targetH = Math.max(1, Math.round(img.height * scale));

    const canvas = document.createElement('canvas');
    canvas.width = targetW;
    canvas.height = targetH;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Canvas 2D context unavailable');
    }
    ctx.drawImage(img, 0, 0, targetW, targetH);

    const webpBlob = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(
        (blob) => (blob ? resolve(blob) : reject(new Error('WebP encoding failed'))),
        'image/webp',
        quality
      );
    });

    // Generate center-cropped square thumbnail
    const thumbCanvas = document.createElement('canvas');
    thumbCanvas.width = thumbnailSize;
    thumbCanvas.height = thumbnailSize;
    const thumbCtx = thumbCanvas.getContext('2d');
    if (!thumbCtx) {
      throw new Error('Thumbnail Canvas 2D context unavailable');
    }

    const minDim = Math.min(img.width, img.height);
    const sx = Math.max(0, Math.floor((img.width - minDim) / 2));
    const sy = Math.max(0, Math.floor((img.height - minDim) / 2));
    thumbCtx.drawImage(img, sx, sy, minDim, minDim, 0, 0, thumbnailSize, thumbnailSize);

    const thumbBlob = await new Promise<Blob>((resolve, reject) => {
      thumbCanvas.toBlob(
        (blob) => (blob ? resolve(blob) : reject(new Error('Thumbnail WebP encoding failed'))),
        'image/webp',
        0.75
      );
    });

    const baseName = file.name.replace(/\.[^/.]+$/, '');
    const webpFile = new File([webpBlob], `${baseName}.webp`, { type: 'image/webp' });
    const thumbnailFile = new File([thumbBlob], `${baseName}_thumb.webp`, { type: 'image/webp' });

    return {
      webpFile,
      thumbnailFile,
      previewUrl: URL.createObjectURL(webpBlob),
      thumbnailPreviewUrl: URL.createObjectURL(thumbBlob),
    };
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}
