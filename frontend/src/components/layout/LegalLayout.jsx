import { Link, NavLink } from 'react-router-dom';
import { ArrowLeft, ShieldCheck } from 'lucide-react';

const navLinks = [
  { to: '/privacy-policy', label: 'Privacy Policy' },
  { to: '/terms-of-service', label: 'Terms of Service' },
  { to: '/data-deletion', label: 'Data Deletion' },
];

export default function LegalLayout({ title, subtitle, lastUpdated, children }) {
  return (
    <div className="min-h-screen bg-slate-50 text-left text-slate-700">
      {/* Top Navigation */}
      <header className="sticky top-0 z-10 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-4xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <Link
            to="/login"
            className="flex items-center gap-2 text-base font-bold tracking-tight text-indigo-600 no-underline hover:text-indigo-700"
          >
            <ShieldCheck className="h-5 w-5" />
            <span>TaskFlow</span>
          </Link>

          <nav className="flex flex-wrap items-center gap-1 sm:gap-2">
            {navLinks.map(({ to, label }) => (
              <NavLink
                key={to}
                to={to}
                className={({ isActive }) =>
                  `rounded-lg px-2.5 py-1.5 text-xs font-medium no-underline transition sm:px-3 sm:text-sm ${
                    isActive
                      ? 'bg-indigo-50 text-indigo-700'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`
                }
              >
                {label}
              </NavLink>
            ))}
          </nav>

          <Link
            to="/login"
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 no-underline transition hover:bg-slate-50 sm:text-sm"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Sign In
          </Link>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-12">
        <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-10">
          <div className="border-b border-slate-200 pb-6">
            <p className="m-0! text-xs font-semibold uppercase tracking-wider text-indigo-600!">
              Legal Documentation
            </p>
            <h1 className="mt-2! mb-0! text-3xl! font-bold! leading-tight! tracking-tight! text-slate-900! sm:text-4xl!">
              {title}
            </h1>
            {subtitle && (
              <p className="mt-2! text-sm! leading-relaxed text-slate-600! sm:text-base!">
                {subtitle}
              </p>
            )}
            <p className="mt-3! text-xs! font-medium text-slate-500!">
              Effective Date: {lastUpdated} &middot; Last Updated: {lastUpdated}
            </p>
          </div>

          <div className="mt-8 space-y-8 text-sm leading-relaxed text-slate-700 sm:text-[15px]">
            {children}
          </div>
        </article>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-4xl flex-col items-center justify-between gap-3 px-4 py-6 text-xs text-slate-500 sm:flex-row sm:px-6">
          <p className="m-0! text-slate-500!">
            &copy; {new Date().getFullYear()} TaskFlow. All rights reserved.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4">
            {navLinks.map(({ to, label }) => (
              <Link
                key={to}
                to={to}
                className="text-slate-500 no-underline hover:text-indigo-600"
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
      <h2 className="m-0! border-b border-slate-100 pb-2 text-lg! font-semibold! leading-snug! text-slate-900! sm:text-xl!">
        {number ? `${number}. ` : ''}
        {title}
      </h2>
      <div className="space-y-3">{children}</div>
    </section>
  );
}
