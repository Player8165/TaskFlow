import { useState } from 'react';

const SIZES = {
  xs: 'h-6 w-6 text-[10px]',
  sm: 'h-8 w-8 text-xs',
  md: 'h-10 w-10 text-sm',
  lg: 'h-14 w-14 text-base',
};

function getInitials(name) {
  if (!name) return '?';
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export default function Avatar({ src, name, size = 'sm', className = '' }) {
  const [imgError, setImgError] = useState(false);
  const sizeClass = SIZES[size] || SIZES.sm;

  if (src && !imgError) {
    return (
      <img
        src={src}
        alt={name || 'User avatar'}
        onError={() => setImgError(true)}
        referrerPolicy="no-referrer"
        className={`shrink-0 rounded-full object-cover ring-2 ring-arctic/80 ${sizeClass} ${className}`}
      />
    );
  }

  return (
    <span
      aria-label={name || 'User avatar'}
      className={`inline-flex shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-sapphire to-spruce font-bold text-lace ring-2 ring-arctic/80 ${sizeClass} ${className}`}
    >
      {getInitials(name)}
    </span>
  );
}
