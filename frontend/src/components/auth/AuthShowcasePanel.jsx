import { useEffect, useState } from 'react';
import Logo from '../ui/Logo';

const FALLBACK_IMG =
  'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcR4D-qc-_n7Gt6Ah8JnoPySDbonP4N0RkMmf8btzNtPdg&s=10';

const SLIDES = [
  {
    src: 'https://img.magnific.com/premium-photo/vibrant-sunset-casting-warm-glow-rugged-mountain-terraingenerate-ai_1035633-102375.jpg?semt=ais_hybrid&w=740&q=80',
    caption: 'Organize Work,\nDeliver Faster',
  },
  {
    src: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcR4D-qc-_n7Gt6Ah8JnoPySDbonP4N0RkMmf8btzNtPdg&s=10',
    caption: 'Align Your Team,\nHit Every Goal',
  },
  {
    src: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQw5U00Dc--LCa_fpvzbOrQw90HCBXFnauu9li_-ZUbPA&s=10',
    caption: 'Track Progress,\nStay in Flow',
  },
];

export default function AuthShowcasePanel() {
  const [active, setActive] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setActive((prev) => (prev + 1) % SLIDES.length);
    }, 4500);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="hidden p-3 pr-0 md:col-span-6 md:flex">
      <div className="relative flex min-h-[520px] w-full flex-col justify-between overflow-hidden rounded-2xl bg-peacock">
        {/* Background Carousel Images */}
        {SLIDES.map((slide, idx) => (
          <img
            key={slide.src}
            src={slide.src}
            alt=""
            aria-hidden="true"
            onError={(e) => {
              if (e.currentTarget.src !== FALLBACK_IMG) {
                e.currentTarget.src = FALLBACK_IMG;
              }
            }}
            className={`absolute inset-0 h-full w-full object-cover object-center transition-opacity duration-700 ${
              idx === active ? 'opacity-100' : 'opacity-0'
            }`}
          />
        ))}

        {/* Subtle gradient overlay for crisp text legibility */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-peacock/85 via-peacock/15 to-peacock/35" />

        {/* Top Logo (no border or background) */}
        <div className="relative z-10 p-6">
          <div className="inline-flex items-center gap-2.5 drop-shadow-[0_2px_8px_rgba(0,0,0,0.45)]">
            <Logo className="h-6 w-6 text-white" />
            <span className="text-lg font-extrabold tracking-tight text-white">TaskFlow</span>
          </div>
        </div>

        {/* Bottom Caption & Carousel Indicators */}
        <div className="relative z-10 p-7 text-center">
          <p className="whitespace-pre-line text-2xl font-bold leading-snug tracking-tight text-white drop-shadow-[0_2px_10px_rgba(0,0,0,0.45)]">
            {SLIDES[active].caption}
          </p>

          <div className="mt-5 flex items-center justify-center gap-2">
            {SLIDES.map((slide, idx) => (
              <button
                key={slide.src}
                type="button"
                onClick={() => setActive(idx)}
                aria-label={`Show slide ${idx + 1}`}
                className={`h-1.5 cursor-pointer rounded-full transition-all ${
                  idx === active ? 'w-8 bg-white' : 'w-4 bg-white/45 hover:bg-white/75'
                }`}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
