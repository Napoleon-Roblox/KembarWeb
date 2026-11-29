import { DEFAULT_LOGO_SRC } from '../config/siteConfig';

interface BrandMarkProps {
  src?: string;
  alt?: string;
  size?: number;
  className?: string;
}

export function BrandMark({
  src,
  alt = 'Brand Logo',
  size = 48,
  className = '',
}: BrandMarkProps) {
  const effectiveSrc = src?.trim() ? src : DEFAULT_LOGO_SRC;

  return (
    <img
      src={effectiveSrc}
      alt={alt}
      width={size}
      height={size}
      style={{ width: size, height: size }}
      className={`object-cover select-none ${className}`}
      draggable={false}
      onError={(e) => {
        const img = e.currentTarget;
        if (!img.dataset.fallbackApplied) {
          img.dataset.fallbackApplied = 'true';
          img.src = DEFAULT_LOGO_SRC;
        }
      }}
    />
  );
}
