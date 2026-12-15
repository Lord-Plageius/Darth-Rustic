import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { useLearningPath } from '../context/LearningPathContext';

export type AppTab =
  | 'home'
  | 'exercises'
  | 'book'
  | 'quiz'
  | 'sandbox'
  | 'videos'
  | 'roadmap'
  | 'concepts'
  | 'flashcards'
  | 'notes';

interface HeaderProps {
  activeTab: AppTab;
  onSelectTab: (tab: AppTab) => void;
}

const TAB_ITEMS: { id: AppTab; label: string }[] = [
  { id: 'home', label: 'Home' },
  { id: 'exercises', label: 'Exercises' },
  { id: 'book', label: 'The Book' },
  { id: 'quiz', label: 'Quiz' },
  { id: 'sandbox', label: 'Sandbox' },
  { id: 'videos', label: 'Videos' },
  { id: 'roadmap', label: 'Roadmap' },
  { id: 'concepts', label: 'Memory Lab' },
  { id: 'flashcards', label: 'Flashcards' },
  { id: 'notes', label: 'Notes' },
];

export function BrandLogo() {
  return (
    <svg
      width="30"
      height="30"
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className="shrink-0"
    >
      <rect
        x="1"
        y="1"
        width="30"
        height="30"
        rx="8"
        fill="#151F30"
        stroke="#334155"
        strokeWidth="1.5"
      />
      {/* Gear teeth / Rust cog ring */}
      <path
        d="M16 5.5L17.6 7.8L20.3 7.2L20.9 9.9L23.5 10.6L22.9 13.3L25 15L23.2 17.1L24.2 19.7L21.7 20.9L21.5 23.6L18.8 23.6L17.4 25.9L14.9 24.8L12.6 26.2L11.2 23.9L8.5 23.8L8.4 21.1L5.9 19.9L6.9 17.3L5.1 15.2L7.2 13.5L6.6 10.8L9.2 10.1L9.8 7.4L12.5 8L14.1 5.7L16 5.5Z"
        stroke="#EA580C"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      {/* Inner microprocessor die & circuit core */}
      <rect
        x="11.5"
        y="11.5"
        width="9"
        height="9"
        rx="2"
        fill="#0B111A"
        stroke="#38BDF8"
        strokeWidth="1.6"
      />
      <circle cx="16" cy="16" r="2" fill="#F97316" />
    </svg>
  );
}

export function Header({ activeTab, onSelectTab }: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { authReady, user, signIn, signOutUser } = useLearningPath();

  const handleAuthAction = () => {
    if (user) {
      void signOutUser();
    } else {
      void signIn();
    }
  };

  const handleTabClick = (tab: AppTab) => {
    onSelectTab(tab);
    setMobileOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 bg-[#0B111A]/95 backdrop-blur-md border-b border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-2 xl:gap-5">
        {/* Zone 1: Logo to the left of Darth Rustic */}
        <button
          type="button"
          onClick={() => handleTabClick('home')}
          className="inline-flex items-center gap-2 font-display text-base xl:text-lg font-bold tracking-tight text-white whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 rounded-lg pr-1"
        >
          <BrandLogo />
          <span>Darth Rustic</span>
        </button>

        {/* Zone 2: Single-line Top Tab Buttons */}
        <nav
          aria-label="Primary sections"
          className="hidden lg:flex items-center gap-0.5 xl:gap-1"
        >
          {TAB_ITEMS.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                aria-current={isActive ? 'page' : undefined}
                onClick={() => handleTabClick(item.id)}
                className={`px-2 xl:px-2.5 py-2 min-h-[38px] text-xs xl:text-[13px] font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 ${
                  isActive
                    ? 'bg-orange-600 text-white shadow-xs'
                    : 'text-slate-300 hover:text-white hover:bg-slate-800/80'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single Primary Auth Action */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            disabled={!authReady}
            onClick={handleAuthAction}
            className={`hidden lg:inline-flex items-center justify-center px-4 py-2 min-h-[40px] text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0B111A] focus-visible:ring-orange-500 disabled:opacity-60 ${
              user
                ? 'text-slate-100 bg-slate-800 hover:bg-slate-700 border border-slate-700'
                : 'text-white bg-slate-800 hover:bg-slate-700 border border-slate-700'
            }`}
          >
            {!authReady ? 'Loading...' : user ? 'Sign Out' : 'Sign In'}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="lg:hidden inline-flex items-center justify-center w-11 h-11 rounded-lg border border-slate-700 bg-slate-900 text-slate-100 hover:bg-slate-800 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="lg:hidden border-t border-slate-800 bg-[#0F1722] px-6 py-4 space-y-2">
          <nav aria-label="Mobile sections" className="grid grid-cols-2 gap-1.5">
            {TAB_ITEMS.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-current={isActive ? 'page' : undefined}
                  onClick={() => handleTabClick(item.id)}
                  className={`py-2.5 px-3 text-left text-sm font-medium rounded-lg transition-colors ${
                    isActive
                      ? 'bg-orange-600 text-white'
                      : 'text-slate-200 hover:text-white hover:bg-slate-800/70'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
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
