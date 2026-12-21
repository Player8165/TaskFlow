export default function Logo({ className = 'h-6 w-6' }) {
  return (
    <svg
      viewBox="0 0 100 90"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      {/* Left half (T) */}
      <path d="M18 14 H46 V78 L34 68 V28 H8 Z" />
      {/* Right half (F) */}
      <path d="M54 14 H82 L92 28 H66 V40 H74 L82 53 H66 V68 L54 78 Z" />
    </svg>
  );
}
