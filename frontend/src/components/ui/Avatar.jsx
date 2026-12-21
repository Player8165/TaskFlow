import { useEffect, useState } from 'react';
import { ExternalLink, X } from 'lucide-react';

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

export default function Avatar({ src, name, size = 'sm', previewable = true, className = '' }) {
  const [imgError, setImgError] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const sizeClass = SIZES[size] || SIZES.sm;

  // Reset error state whenever src changes (e.g. live URL preview in ProfilePage)
  useEffect(() => {
    setImgError(false);
  }, [src]);

  useEffect(() => {
    if (!previewOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setPreviewOpen(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [previewOpen]);

  if (src && !imgError) {
    const imgElement = (
      <img
        src={src}
        alt={name || 'User avatar'}
        onError={() => setImgError(true)}
        referrerPolicy="no-referrer"
        className={`shrink-0 rounded-full object-cover ring-2 ring-arctic/80 ${sizeClass} ${className}`}
      />
    );

    if (!previewable) return imgElement;

    return (
      <>
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            setPreviewOpen(true);
          }}
          title="Click to preview avatar"
          className="inline-flex shrink-0 cursor-pointer rounded-full transition hover:scale-105 focus:outline-none focus:ring-2 focus:ring-sapphire"
        >
          {imgElement}
        </button>

        {previewOpen && (
          <div
            onClick={() => setPreviewOpen(false)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-peacock/70 p-4 backdrop-blur-xs"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-sm overflow-hidden rounded-2xl border border-arctic bg-white shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-arctic/70 px-4 py-3">
                <p className="truncate text-sm font-bold text-peacock">
                  {name ? `${name} — Avatar` : 'Avatar Preview'}
                </p>
                <button
                  type="button"
                  onClick={() => setPreviewOpen(false)}
                  className="cursor-pointer rounded-lg p-1 text-spruce hover:bg-bubblegum/50 hover:text-peacock"
                  aria-label="Close preview"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="flex flex-col items-center gap-4 p-6">
                <img
                  src={src}
                  alt={name || 'Avatar preview'}
                  referrerPolicy="no-referrer"
                  className="h-52 w-52 rounded-full object-cover ring-4 ring-arctic shadow-md"
                />
                <a
                  href={src}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-arctic/50 px-3 py-1.5 text-xs font-semibold text-peacock hover:bg-sapphire/40"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  Open Original Image
                </a>
              </div>
            </div>
          </div>
        )}
      </>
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
