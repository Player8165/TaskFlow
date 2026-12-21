import { forwardRef } from 'react';

const Input = forwardRef(({ label, error, className = '', ...props }, ref) => (
  <div className="w-full">
    {label && (
      <label className="mb-1.5 block text-sm font-semibold text-peacock">{label}</label>
    )}
    <input
      ref={ref}
      className={`w-full rounded-xl border bg-white/90 px-3.5 py-2.5 text-sm text-peacock placeholder:text-slate-400 shadow-xs transition focus:outline-none focus:ring-2 ${
        error
          ? 'border-ballet focus:border-ballet focus:ring-bubblegum'
          : 'border-arctic focus:border-sapphire focus:ring-arctic/70'
      } ${className}`}
      {...props}
    />
    {error && <p className="mt-1 text-xs font-medium text-[#b93c23]">{error}</p>}
  </div>
));

Input.displayName = 'Input';
export default Input;
