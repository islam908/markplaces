import { useState, useRef, useEffect, type ImgHTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

interface OptimizedImageProps extends Omit<ImgHTMLAttributes<HTMLImageElement>, 'onError'> {
  /** Fallback content when image fails (defaults to placeholder) */
  fallbackClassName?: string;
}

/**
 * Lazy-loaded image with IntersectionObserver.
 * - Only fetches image when it enters viewport.
 * - Shows skeleton placeholder until loaded.
 * - Shows fallback on error.
 */
const OptimizedImage = ({
  src,
  alt,
  className,
  fallbackClassName,
  ...props
}: OptimizedImageProps) => {
  const [status, setStatus] = useState<'idle' | 'loading' | 'loaded' | 'error'>('idle');
  const imgRef = useRef<HTMLImageElement>(null);
  const observerRef = useRef<IntersectionObserver | null>(null);

  useEffect(() => {
    const el = imgRef.current;
    if (!el || !src) return;

    observerRef.current = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setStatus('loading');
          observerRef.current?.disconnect();
        }
      },
      { rootMargin: '200px' }, // start loading 200px before viewport
    );

    observerRef.current.observe(el);
    return () => observerRef.current?.disconnect();
  }, [src]);

  if (!src) {
    return (
      <div
        className={cn(
          'bg-muted flex items-center justify-center text-muted-foreground',
          fallbackClassName || className,
        )}
      >
        <svg className="w-8 h-8 opacity-30" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
        </svg>
      </div>
    );
  }

  return (
    <>
      {/* Skeleton placeholder */}
      {status !== 'loaded' && status !== 'error' && (
        <div className={cn('bg-muted animate-pulse', className)} />
      )}

      {status === 'error' && (
        <div
          className={cn(
            'bg-muted flex items-center justify-center text-muted-foreground',
            fallbackClassName || className,
          )}
        >
          <svg className="w-8 h-8 opacity-30" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
        </div>
      )}

      <img
        ref={imgRef}
        src={status === 'loading' || status === 'loaded' ? src : undefined}
        alt={alt}
        className={cn(className, status !== 'loaded' && 'sr-only')}
        loading="lazy"
        decoding="async"
        onLoad={() => setStatus('loaded')}
        onError={() => setStatus('error')}
        {...props}
      />
    </>
  );
};

export default OptimizedImage;
