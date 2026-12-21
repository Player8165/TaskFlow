export default function Button({
  children,
  variant = 'primary',
  size = 'md',
  loading = false,
  className = '',
  disabled,
  ...props
}) {
  const variants = {
    primary:
      'bg-gradient-to-r from-spruce to-peacock text-lace shadow-sm hover:from-peacock hover:to-spruce focus:ring-sapphire',
    accent:
      'bg-ballet text-peacock shadow-sm hover:bg-[#fc7f64] focus:ring-bubblegum',
    secondary:
      'bg-white text-peacock border border-arctic hover:bg-lace/60 hover:border-sage focus:ring-sapphire',
    danger:
      'bg-ballet text-peacock hover:bg-[#f9785c] focus:ring-bubblegum',
    ghost: 'text-spruce hover:bg-arctic/40 hover:text-peacock',
  };

  const sizes = {
    sm: 'px-3 py-1.5 text-xs',
    md: 'px-4 py-2 text-sm',
    lg: 'px-5 py-2.5 text-base',
  };

  return (
    <button
      disabled={disabled || loading}
      className={`inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg font-semibold transition focus:outline-none focus:ring-2 focus:ring-offset-1 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60 ${variants[variant]} ${sizes[size]} ${className}`}
      {...props}
    >
      {loading && (
        <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
      )}
      {children}
    </button>
  );
}
