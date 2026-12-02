import React, { memo, useState, useMemo } from 'react';
import { getOptimizedImageUrl } from '@/utils/image-optimizer';

export interface OptimizedImageProps extends Omit<React.ImgHTMLAttributes<HTMLImageElement>, 'src'> {
  src?: string | null;
  alt: string;
  thumbnail?: boolean;
  thumbSize?: number;
  priority?: boolean;
  fallback?: React.ReactNode;
}

/**
 * Optimized image component:
 * - Enforces loading="lazy" and decoding="async" by default (unless priority=true)
 * - Resolves WebP / thumbnail URLs when thumbnail=true so lists never download full originals
 * - Gracefully renders fallback content on missing src or load error
 */
export const OptimizedImage = memo(function OptimizedImage({
  src,
  alt,
  thumbnail = false,
  thumbSize = 96,
  priority = false,
  fallback = null,
  className = '',
  width,
  height,
  onError,
  ...rest
}: OptimizedImageProps) {
  const [hasError, setHasError] = useState(false);

  const resolvedSrc = useMemo(() => {
    if (!src) return '';
    return getOptimizedImageUrl(src, {
      thumbnail,
      width: typeof width === 'number' ? width : thumbSize,
      height: typeof height === 'number' ? height : thumbSize,
    });
  }, [src, thumbnail, thumbSize, width, height]);

  if (!resolvedSrc || hasError) {
    return <>{fallback}</>;
  }

  return (
    <img
      src={resolvedSrc}
      alt={alt}
      width={width}
      height={height}
      loading={priority ? 'eager' : 'lazy'}
      decoding="async"
      className={className}
      onError={(e) => {
        setHasError(true);
        onError?.(e);
      }}
      {...rest}
    />
  );
});

export interface AvatarThumbnailProps {
  src?: string | null;
  name?: string;
  size?: number;
  className?: string;
  fallbackClassName?: string;
}

/**
 * Lightweight lazy-loaded WebP thumbnail avatar for student/teacher/user lists.
 */
export const AvatarThumbnail = memo(function AvatarThumbnail({
  src,
  name = '',
  size = 48,
  className = 'size-full object-cover',
  fallbackClassName = '',
}: AvatarThumbnailProps) {
  const initials = useMemo(() => {
    const parts = name.trim().split(/\s+/).filter(Boolean);
    if (parts.length === 0) return '?';
    if (parts.length === 1) return parts[0].charAt(0).toUpperCase();
    return `${parts[0].charAt(0)}${parts[parts.length - 1].charAt(0)}`.toUpperCase();
  }, [name]);

  return (
    <OptimizedImage
      src={src}
      alt={name || 'Avatar'}
      thumbnail
      thumbSize={size * 2}
      width={size}
      height={size}
      className={className}
      fallback={
        <span className={`flex items-center justify-center w-full h-full font-black select-none ${fallbackClassName}`}>
          {initials}
        </span>
      }
    />
  );
});

export default OptimizedImage;
