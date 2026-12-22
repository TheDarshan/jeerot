import { SITE_CONFIG } from '../config/site';
import { BrandLogo } from './BrandLogo';

interface FooterProps {
  onNavigate: (path: string) => void;
}

export function Footer({ onNavigate }: FooterProps) {
  return (
    <footer className="border-t border-[#0F1E3D] bg-[#0F1E3D] py-12 text-white">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div>
            <BrandLogo size="md" variant="navy" />
            <p className="mt-2.5 text-sm text-white/75">{SITE_CONFIG.tagline}</p>
          </div>

          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-white/80">
            <a
              href="#problem"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/');
                requestAnimationFrame(() =>
                  document.querySelector('#problem')?.scrollIntoView({ behavior: 'smooth' }),
                );
              }}
              className="hover:text-white whitespace-nowrap"
            >
              Problem
            </a>
            <a
              href="#teasers"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/');
                requestAnimationFrame(() =>
                  document.querySelector('#teasers')?.scrollIntoView({ behavior: 'smooth' }),
                );
              }}
              className="hover:text-white whitespace-nowrap"
            >
              Teasers
            </a>
            <a
              href="#waitlist"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/');
                requestAnimationFrame(() =>
                  document.querySelector('#waitlist')?.scrollIntoView({ behavior: 'smooth' }),
                );
              }}
              className="hover:text-white whitespace-nowrap"
            >
              Waitlist
            </a>
            <a
              href="/admin"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/admin');
                window.scrollTo({ top: 0, behavior: 'auto' });
              }}
              className="hover:text-white underline-offset-4 hover:underline whitespace-nowrap"
            >
              Admin
            </a>
          </div>
        </div>

        <div className="mt-8 flex flex-col gap-2 border-t border-white/15 pt-6 text-xs text-white/65 sm:flex-row sm:items-center sm:justify-between">
          <p>{SITE_CONFIG.footerNote}</p>
          <p>© {new Date().getFullYear()} {SITE_CONFIG.brandName}</p>
        </div>
      </div>
    </footer>
  );
}
