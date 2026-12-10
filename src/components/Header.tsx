import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { useLearningPath } from '../context/LearningPathContext';

export function Header() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { authReady, user, signIn, signOutUser } = useLearningPath();

  const navItems = [
    { href: '#projects', label: 'Projects' },
    { href: '#book', label: 'The Book' },
    { href: '#roadmap', label: 'Roadmap' },
    { href: '#concepts', label: 'Memory Lab' },
    { href: '#notes', label: 'Field Notes' },
  ];

  const handleAuthAction = () => {
    if (user) {
      void signOutUser();
    } else {
      void signIn();
    }
  };

  return (
    <header className="sticky top-0 z-40 bg-[#0B111A]/95 backdrop-blur-md border-b border-slate-800">
      <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <a
          href="#top"
          className="font-display text-lg font-bold tracking-tight text-white whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 rounded"
        >
          Darth Rustic
        </a>

        {/* Zone 2: 5 concise single-line navigation links */}
        <nav
          aria-label="Primary"
          className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-300"
        >
          {navItems.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="hover:text-white hover:underline underline-offset-4 decoration-orange-500 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 rounded"
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: Single Primary Action */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            disabled={!authReady}
            onClick={handleAuthAction}
            className={`hidden md:inline-flex items-center justify-center px-4 py-2 min-h-[40px] text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0B111A] focus-visible:ring-orange-500 disabled:opacity-60 ${
              user
                ? 'text-slate-100 bg-slate-800 hover:bg-slate-700 border border-slate-700'
                : 'text-white bg-orange-600 hover:bg-orange-500'
            }`}
          >
            {!authReady ? 'Loading...' : user ? 'Sign Out' : 'Sign In'}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-lg border border-slate-700 bg-slate-900 text-slate-100 hover:bg-slate-800 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t border-slate-800 bg-[#0F1722] px-6 py-4 space-y-2">
          <nav aria-label="Mobile" className="flex flex-col gap-1">
            {navItems.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="py-2.5 px-2 text-sm font-medium text-slate-200 hover:text-white hover:bg-slate-800/70 rounded-lg transition-colors"
              >
                {item.label}
              </a>
            ))}
          </nav>
          <div className="pt-2 border-t border-slate-800">
            <button
              type="button"
              disabled={!authReady}
              onClick={() => {
                setMobileOpen(false);
                handleAuthAction();
              }}
              className="w-full px-4 py-2.5 min-h-[44px] text-sm font-medium text-white bg-orange-600 hover:bg-orange-500 rounded-lg transition-colors disabled:opacity-60"
            >
              {!authReady ? 'Loading...' : user ? 'Sign Out' : 'Sign In with Google'}
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
