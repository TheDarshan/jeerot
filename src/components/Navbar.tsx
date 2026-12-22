import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { SITE_CONFIG } from '../config/site';
import { BrandLogo } from './BrandLogo';

interface NavbarProps {
  currentPath: string;
  onNavigate: (path: string) => void;
}

const NAV_LINKS = [
  { label: 'Problem', href: '#problem' },
  { label: 'Example', href: '#how-it-works' },
  { label: 'Teasers', href: '#teasers' },
  { label: 'FAQ', href: '#faq' },
] as const;

export function Navbar({ currentPath, onNavigate }: NavbarProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const isHome = currentPath === '/';

  const handleLinkClick = (href: string) => {
    setMenuOpen(false);
    if (!isHome) {
      onNavigate('/');
      requestAnimationFrame(() => {
        const target = document.querySelector(href);
        target?.scrollIntoView({ behavior: 'smooth' });
      });
      return;
    }
    const target = document.querySelector(href);
    target?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[#0F1E3D]/15 bg-[#F8F7F2]">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
        {/* Zone 1: Brand wordmark only */}
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            setMenuOpen(false);
            onNavigate('/');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          aria-label={`${SITE_CONFIG.brandName} home`}
          className="rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#2456E6]"
        >
          <BrandLogo variant="light" />
        </a>

        {/* Zone 2: 4 clean single-line navigation links */}
        <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-7">
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={(e) => {
                e.preventDefault();
                handleLinkClick(link.href);
              }}
              className="text-sm font-medium text-[#172033] transition-colors hover:text-[#2456E6] hover:underline underline-offset-4 whitespace-nowrap shrink-0 rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#2456E6]"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: Single primary CTA + mobile menu toggle */}
        <div className="flex items-center gap-3 shrink-0">
          <a
            href="#waitlist"
            onClick={(e) => {
              e.preventDefault();
              handleLinkClick('#waitlist');
            }}
            className="hidden sm:inline-flex items-center justify-center rounded-md bg-[#2456E6] px-4 py-2 text-sm font-semibold text-white transition-transform duration-150 hover:bg-[#1D47C4] active:translate-y-px whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2456E6]"
          >
            Join waitlist
          </a>
          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={menuOpen}
            className="inline-flex h-11 w-11 items-center justify-center rounded-md border border-[#0F1E3D]/20 bg-white text-[#0F1E3D] md:hidden focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2456E6]"
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile navigation drawer */}
      {menuOpen && (
        <div className="border-t border-[#0F1E3D]/15 bg-white px-4 py-4 md:hidden">
          <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={(e) => {
                  e.preventDefault();
                  handleLinkClick(link.href);
                }}
                className="flex min-h-11 items-center px-2 text-base font-medium text-[#172033] hover:text-[#2456E6]"
              >
                {link.label}
              </a>
            ))}
            <a
              href="#waitlist"
              onClick={(e) => {
                e.preventDefault();
                handleLinkClick('#waitlist');
              }}
              className="mt-2 flex min-h-11 items-center justify-center rounded-md bg-[#2456E6] px-4 text-sm font-semibold text-white"
            >
              Join the waitlist
            </a>
          </nav>
        </div>
      )}
    </header>
  );
}
