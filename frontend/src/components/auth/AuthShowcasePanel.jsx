import { useEffect, useState } from 'react';
import Logo from '../ui/Logo';

const SLIDES = [
  {
    src: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRS2wadCjrG7lTC_m7hMe6bQwZv_UOV4_HQFwzPE2_MSQ&s=10',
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
    <div className="hidden p-3 pr-0 md:col-span-5 md:flex">
      <div className="relative flex h-full w-full flex-col justify-between overflow-hidden rounded-2xl bg-peacock">
        {/* Background Carousel Images */}
        {SLIDES.map((slide, idx) => (
          <img
            key={slide.src}
            src={slide.src}
            alt=""
            aria-hidden="true"
            className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ${
              idx === active ? 'opacity-100' : 'opacity-0'
            }`}
          />
        ))}

        {/* Subtle theme-tinted gradient overlay for crisp legibility */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-peacock/90 via-peacock/25 to-peacock/45" />

        {/* Top Logo */}
        <div className="relative z-10 flex items-center justify-between p-5">
          <div className="inline-flex items-center gap-2 rounded-xl bg-peacock/65 px-3 py-1.5 backdrop-blur-xs ring-1 ring-white/15">
            <Logo className="h-5 w-5 text-white" />
            <span className="text-sm font-extrabold tracking-tight text-white">TaskFlow</span>
          </div>
        </div>

        {/* Bottom Caption & Carousel Indicators */}
        <div className="relative z-10 p-6 text-center">
          <p className="whitespace-pre-line text-xl font-bold leading-snug tracking-tight text-white drop-shadow-sm">
            {SLIDES[active].caption}
          </p>

          <div className="mt-4 flex items-center justify-center gap-2">
            {SLIDES.map((slide, idx) => (
              <button
                key={slide.src}
                type="button"
                onClick={() => setActive(idx)}
                aria-label={`Show slide ${idx + 1}`}
                className={`h-1.5 cursor-pointer rounded-full transition-all ${
                  idx === active ? 'w-7 bg-white' : 'w-3.5 bg-white/40 hover:bg-white/70'
                }`}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
