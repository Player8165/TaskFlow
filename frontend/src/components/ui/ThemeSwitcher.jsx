import { useEffect, useRef, useState } from 'react';
import { Palette, Check } from 'lucide-react';

export const THEME_STORAGE_KEY = 'taskflow_theme';

export const THEMES = [
  {
    id: 'peacock',
    name: 'Peacock Spruce',
    colors: ['#053229', '#355E58', '#72B0AB', '#FE9179'],
  },
  {
    id: 'indigo',
    name: 'Midnight Indigo',
    colors: ['#16183D', '#363B8A', '#6C72E0', '#FF7D6B'],
  },
  {
    id: 'sunset',
    name: 'Sunset Terracotta',
    colors: ['#2E1512', '#7A2E24', '#E06D53', '#F79D5C'],
  },
  {
    id: 'plum',
    name: 'Royal Plum',
    colors: ['#24102F', '#582873', '#9D5BD2', '#FF7597'],
  },
  {
    id: 'ocean',
    name: 'Ocean Cobalt',
    colors: ['#0A2240', '#1B4D89', '#3E92CC', '#FF8A5B'],
  },
  {
    id: 'botanical',
    name: 'Emerald Botanical',
    colors: ['#0F291E', '#255941', '#52B788', '#F4845F'],
  },
];

export function applyTheme(themeId) {
  const valid = THEMES.some((t) => t.id === themeId) ? themeId : 'peacock';
  document.documentElement.setAttribute('data-theme', valid);
  return valid;
}

export function initSavedTheme() {
  try {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    return applyTheme(saved || 'peacock');
  } catch {
    return applyTheme('peacock');
  }
}

export default function ThemeSwitcher({ placement = 'down', compact = false }) {
  const [open, setOpen] = useState(false);
  const [activeTheme, setActiveTheme] = useState(() => initSavedTheme());
  const [previewTheme, setPreviewTheme] = useState(null);
  const containerRef = useRef(null);

  useEffect(() => {
    const handleOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
        setPreviewTheme(null);
        applyTheme(activeTheme);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [activeTheme]);

  const handleHover = (themeId) => {
    setPreviewTheme(themeId);
    applyTheme(themeId);
  };

  const handleLeaveList = () => {
    setPreviewTheme(null);
    applyTheme(activeTheme);
  };

  const handleSelect = (themeId, event) => {
    const commit = () => {
      const resolved = applyTheme(themeId);
      setActiveTheme(resolved);
      setPreviewTheme(null);
      try {
        localStorage.setItem(THEME_STORAGE_KEY, resolved);
      } catch {
        // Ignore storage errors
      }
      setOpen(false);
    };

    // Circular ripple reveal using View Transitions API when supported
    if (
      typeof document.startViewTransition === 'function' &&
      !window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      const rect = event.currentTarget.getBoundingClientRect();
      const x = `${Math.round(rect.left + rect.width / 2)}px`;
      const y = `${Math.round(rect.top + rect.height / 2)}px`;
      document.documentElement.style.setProperty('--theme-x', x);
      document.documentElement.style.setProperty('--theme-y', y);
      document.startViewTransition(commit);
    } else {
      commit();
    }
  };

  const currentObj = THEMES.find((t) => t.id === (previewTheme || activeTheme)) || THEMES[0];

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-label="Switch color theme"
        className={`inline-flex cursor-pointer items-center gap-2 rounded-xl border border-arctic/90 bg-white/95 px-3 py-1.5 text-xs font-bold text-peacock shadow-xs backdrop-blur transition hover:scale-[1.02] hover:border-sapphire hover:bg-lace/70 ${
          compact ? 'px-2.5 py-1.5' : 'w-full justify-between'
        }`}
      >
        <span className="flex items-center gap-2">
          <Palette className="h-3.5 w-3.5 text-spruce" />
          <span>{compact ? 'Themes' : currentObj.name}</span>
        </span>
        <span className="flex items-center -space-x-1">
          {currentObj.colors.slice(0, 3).map((c) => (
            <span
              key={c}
              className="h-3 w-3 rounded-full ring-1 ring-white"
              style={{ backgroundColor: c }}
            />
          ))}
        </span>
      </button>

      {open && (
        <div
          onMouseLeave={handleLeaveList}
          className={`absolute z-50 w-60 max-w-[calc(100vw-2rem)] rounded-2xl border border-arctic bg-white/95 p-2 shadow-2xl backdrop-blur-md transition-all ${
            placement === 'up' ? 'bottom-full left-0 mb-2' : 'top-full right-0 mt-2'
          }`}
        >
          <p className="px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-muted-strong text-slate-500">
            Hover to preview &middot; Click to apply
          </p>
          <div className="mt-1 space-y-1">
            {THEMES.map((theme) => {
              const isSelected = activeTheme === theme.id;
              const isPreviewing = previewTheme === theme.id;
              return (
                <button
                  key={theme.id}
                  type="button"
                  onMouseEnter={() => handleHover(theme.id)}
                  onFocus={() => handleHover(theme.id)}
                  onClick={(e) => handleSelect(theme.id, e)}
                  className={`flex w-full cursor-pointer items-center justify-between rounded-xl px-2.5 py-2 text-left text-xs font-semibold transition ${
                    isSelected
                      ? 'bg-peacock text-lace shadow-xs'
                      : isPreviewing
                      ? 'scale-[1.02] bg-lace text-peacock'
                      : 'text-peacock hover:bg-arctic/40'
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <span className="flex items-center -space-x-1">
                      {theme.colors.map((hex) => (
                        <span
                          key={hex}
                          className="h-3.5 w-3.5 rounded-full ring-1 ring-white"
                          style={{ backgroundColor: hex }}
                        />
                      ))}
                    </span>
                    <span>{theme.name}</span>
                  </span>
                  {isSelected && <Check className="h-3.5 w-3.5 shrink-0 text-ballet" />}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
