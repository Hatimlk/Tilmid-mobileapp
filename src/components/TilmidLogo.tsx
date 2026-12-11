import React, { useState } from 'react';
import { TILMID_BRAND } from '../data/brand';

interface TilmidLogoProps {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export const TilmidLogo: React.FC<TilmidLogoProps> = ({ size = 'md', className = '' }) => {
  const [src, setSrc] = useState<string>(TILMID_BRAND.logoUrl);

  const dims =
    size === 'sm'
      ? 'w-8 h-8 rounded-lg p-1'
      : size === 'lg'
        ? 'w-12 h-12 rounded-2xl p-1.5'
        : 'w-9 h-9 rounded-xl p-1';

  return (
    <span
      className={`inline-flex items-center justify-center bg-white border border-[#040FD9]/15 shadow-xs shrink-0 overflow-hidden ${dims} ${className}`}
    >
      <img
        src={src}
        alt="TILMID"
        onError={() => {
          if (src !== TILMID_BRAND.logoFallbackUrl) {
            setSrc(TILMID_BRAND.logoFallbackUrl);
          }
        }}
        className="w-full h-full object-contain"
      />
    </span>
  );
};
