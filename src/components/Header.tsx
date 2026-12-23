import { useState } from 'react';
import { Menu, Radar, X } from 'lucide-react';

export type ActiveView = 'home' | 'dashboard';

interface HeaderProps {
  activeView: ActiveView;
  onNavigate: (view: ActiveView, sectionId?: string) => void;
  onOpenIntake: () => void;
}

export function Header({ activeView, onNavigate, onOpenIntake }: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleNav = (view: ActiveView, sectionId?: string) => {
    setMobileMenuOpen(false);
    onNavigate(view, sectionId);
  };

  return (
    <header className="sticky top-0 z-40 bg-surface/90 backdrop-blur-md border-b border-outline no-print">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-20 flex items-center justify-between gap-4 lg:gap-8">
        {/* Zone 1: Brand Wordmark */}
        <button
          type="button"
          onClick={() => handleNav('home', 'home')}
          className="flex items-center gap-3 shrink-0 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-accent rounded"
        >
          <span className="w-9 h-9 rounded bg-cyan-container/60 border border-cyan-accent/40 flex items-center justify-center text-cyan-accent shrink-0">
            <Radar className="w-5 h-5" aria-hidden="true" />
          </span>
          <span className="font-headline text-[15px] sm:text-[16px] font-bold tracking-tight text-on-surface whitespace-nowrap shrink-0">
            Abhijit Das{' '}
            <span className="hidden xl:inline text-on-surface-variant font-body font-normal">
              | Global Cyber Security &amp; OSINT
            </span>
          </span>
        </button>

        {/* Zone 2: Single-line Primary Navigation */}
        <nav aria-label="Primary navigation" className="hidden lg:flex items-center gap-6">
          <button
            type="button"
            onClick={() => handleNav('home', 'home')}
            className="font-label text-[14px] font-semibold text-on-surface-variant hover:text-cyan-accent transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-accent rounded px-1 py-1"
          >
            Home
          </button>
          <button
            type="button"
            onClick={() => handleNav('home', 'services')}
            className="font-label text-[14px] font-semibold text-on-surface-variant hover:text-cyan-accent transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-accent rounded px-1 py-1"
          >
            Services
          </button>
          <button
            type="button"
            onClick={() => handleNav('home', 'process')}
            className="font-label text-[14px] font-semibold text-on-surface-variant hover:text-cyan-accent transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-accent rounded px-1 py-1"
          >
            Process
          </button>
          <button
            type="button"
            onClick={() => handleNav('home', 'ethics')}
            className="font-label text-[14px] font-semibold text-on-surface-variant hover:text-cyan-accent transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-accent rounded px-1 py-1"
          >
            Ethics &amp; Limits
          </button>
          <button
            type="button"
            onClick={() => handleNav('dashboard')}
            aria-current={activeView === 'dashboard' ? 'page' : undefined}
            className={`font-label text-[14px] font-semibold transition-colors whitespace-nowrap shrink-0 hover:text-cyan-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-accent rounded px-1 py-1 ${
              activeView === 'dashboard'
                ? 'text-cyan-accent underline underline-offset-8 decoration-cyan-accent'
                : 'text-on-surface-variant'
            }`}
          >
            Dashboard
          </button>
          <button
            type="button"
            onClick={() => handleNav('home', 'contact')}
            className="font-label text-[14px] font-semibold text-on-surface-variant hover:text-cyan-accent transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-accent rounded px-1 py-1"
          >
            Contact
          </button>
        </nav>

        {/* Zone 3: Primary Action + Mobile Drawer Toggle */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onOpenIntake}
            className="inline-flex items-center justify-center px-4 sm:px-5 py-2.5 rounded bg-cyan-accent text-on-cyan-accent font-label text-[13px] sm:text-[14px] font-semibold hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-accent transition-opacity whitespace-nowrap shrink-0"
          >
            Start Brief
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
            className="lg:hidden inline-flex items-center justify-center w-11 h-11 rounded border border-outline bg-surface-container text-on-surface hover:border-cyan-accent/50 transition-colors shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-accent"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <nav
          aria-label="Mobile navigation"
          className="lg:hidden border-t border-outline bg-surface-container px-4 py-3 flex flex-col gap-1"
        >
          {[
            { label: 'Home', view: 'home' as const, section: 'home' },
            { label: 'Services', view: 'home' as const, section: 'services' },
            { label: 'Process', view: 'home' as const, section: 'process' },
            { label: 'Ethics & Limits', view: 'home' as const, section: 'ethics' },
            { label: 'Dashboard', view: 'dashboard' as const },
            { label: 'Contact & Start', view: 'home' as const, section: 'contact' },
          ].map((item) => (
            <button
              key={item.label}
              type="button"
              onClick={() => handleNav(item.view, item.section)}
              className={`w-full text-left py-3 px-3 rounded font-label text-[15px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-accent ${
                item.view === 'dashboard' && activeView === 'dashboard'
                  ? 'text-cyan-accent bg-cyan-container/30'
                  : 'text-on-surface-variant hover:text-cyan-accent hover:bg-surface-container-high'
              }`}
            >
              {item.label}
            </button>
          ))}
        </nav>
      )}
    </header>
  );
}
