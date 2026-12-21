import { Link, NavLink } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import Logo from '../ui/Logo';

const navLinks = [
  { to: '/privacy-policy', label: 'Privacy Policy' },
  { to: '/terms-of-service', label: 'Terms of Service' },
  { to: '/data-deletion', label: 'Data Deletion' },
];

export default function LegalLayout({ title, subtitle, lastUpdated, children }) {
  return (
    <div className="taskflow-canvas min-h-screen text-left text-slate-700">
      {/* Top Navigation */}
      <header className="sticky top-0 z-10 border-b border-sapphire/25 bg-peacock/95 text-lace backdrop-blur">
        <div className="mx-auto flex max-w-4xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <Link
            to="/login"
            className="flex items-center gap-2 text-base font-extrabold tracking-tight text-lace no-underline hover:text-bubblegum"
          >
            <Logo className="h-5 w-5 text-white" />
            <span>TaskFlow</span>
          </Link>

          <nav className="flex flex-wrap items-center gap-1 sm:gap-2">
            {navLinks.map(({ to, label }) => (
              <NavLink
                key={to}
                to={to}
                className={({ isActive }) =>
                  `rounded-lg px-2.5 py-1.5 text-xs font-semibold no-underline transition sm:px-3 sm:text-sm ${
                    isActive
                      ? 'bg-lace text-peacock'
                      : 'text-arctic hover:bg-white/10 hover:text-lace'
                  }`
                }
              >
                {label}
              </NavLink>
            ))}
          </nav>

          <Link
            to="/login"
            className="inline-flex items-center gap-1.5 rounded-lg border border-sapphire/50 bg-white/10 px-3 py-1.5 text-xs font-semibold text-lace no-underline transition hover:bg-ballet hover:border-ballet hover:text-peacock sm:text-sm"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Sign In
          </Link>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-12">
        <article className="overflow-hidden rounded-2xl border border-arctic bg-white shadow-md">
          <div className="bg-gradient-to-r from-peacock via-spruce to-sapphire px-6 py-7 text-lace sm:px-10 sm:py-9">
            <p className="text-xs font-bold uppercase tracking-widest text-lace/85">
              Legal Documentation
            </p>
            <h1 className="mt-2 text-3xl font-extrabold leading-tight tracking-tight text-white! sm:text-4xl">
              {title}
            </h1>
            {subtitle && (
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-arctic sm:text-base">
                {subtitle}
              </p>
            )}
            <p className="mt-3 text-xs font-medium text-lace/90">
              Effective Date: {lastUpdated} &middot; Last Updated: {lastUpdated}
            </p>
          </div>

          <div className="space-y-8 p-6 text-sm leading-relaxed text-slate-700 sm:p-10 sm:text-[15px]">
            {children}
          </div>
        </article>
      </main>

      {/* Footer */}
      <footer className="border-t border-arctic bg-white/80">
        <div className="mx-auto flex max-w-4xl flex-col items-center justify-between gap-3 px-4 py-6 text-xs text-spruce sm:flex-row sm:px-6">
          <p className="font-medium">&copy; {new Date().getFullYear()} TaskFlow. All rights reserved.</p>
          <div className="flex flex-wrap items-center justify-center gap-4">
            {navLinks.map(({ to, label }) => (
              <Link
                key={to}
                to={to}
                className="font-medium text-spruce no-underline hover:text-peacock hover:underline"
              >
                {label}
              </Link>
            ))}
          </div>
        </div>
      </footer>
    </div>
  );
}

export function LegalSection({ id, number, title, children }) {
  return (
    <section id={id} className="scroll-mt-20 space-y-3">
      <h2 className="border-b border-arctic/70 pb-2 text-lg font-bold leading-snug text-peacock sm:text-xl">
        {number ? `${number}. ` : ''}
        {title}
      </h2>
      <div className="space-y-3">{children}</div>
    </section>
  );
}
