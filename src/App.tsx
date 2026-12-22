import { useEffect, useState } from 'react';
import { AdminPage } from './components/AdminPage';
import { ErrorBoundary } from './components/ErrorBoundary';
import { FaqSection } from './components/FaqSection';
import { Footer } from './components/Footer';
import { HeroSection } from './components/HeroSection';
import { HowItWorksSection } from './components/HowItWorksSection';
import { Navbar } from './components/Navbar';
import { PricingSection } from './components/PricingSection';
import { ProblemSection } from './components/ProblemSection';
import { TeasersSection } from './components/TeasersSection';
import { WaitlistSection } from './components/WaitlistSection';
import { AuthProvider } from './contexts/AuthContext';
import { fetchTeasers } from './services/firestoreService';
import type { TeaserVideo } from './utils/validation';

function getNormalizedPath(): string {
  const raw = window.location.pathname || '/';
  return raw.replace(/\/+$/, '') || '/';
}

export default function App() {
  const [currentPath, setCurrentPath] = useState<string>(() => getNormalizedPath());
  const [teasers, setTeasers] = useState<TeaserVideo[]>([]);
  const [teasersLoading, setTeasersLoading] = useState(true);
  const [teasersError, setTeasersError] = useState<string | null>(null);

  useEffect(() => {
    const onPopState = () => setCurrentPath(getNormalizedPath());
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  useEffect(() => {
    if (currentPath === '/admin') return;
    let cancelled = false;
    setTeasersLoading(true);
    setTeasersError(null);

    fetchTeasers()
      .then((items) => {
        if (!cancelled) {
          setTeasers(items);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setTeasersError('Could not load teasers right now. Showing upcoming placeholders.');
        }
      })
      .finally(() => {
        if (!cancelled) {
          setTeasersLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [currentPath]);

  const navigate = (path: string) => {
    const normalized = path.replace(/\/+$/, '') || '/';
    if (normalized !== getNormalizedPath()) {
      window.history.pushState({}, '', normalized);
    }
    setCurrentPath(normalized);
  };

  return (
    <ErrorBoundary>
      <AuthProvider>
        {currentPath === '/admin' ? (
          <AdminPage onNavigate={navigate} />
        ) : (
          <div className="min-h-screen bg-[#F8F7F2] text-[#172033]">
            <Navbar currentPath={currentPath} onNavigate={navigate} />
            <main>
              <HeroSection teasers={teasers} />
              <ProblemSection />
              <HowItWorksSection />
              <TeasersSection
                teasers={teasers}
                loading={teasersLoading}
                loadError={teasersError}
              />
              <PricingSection />
              <WaitlistSection />
              <FaqSection />
            </main>
            <Footer onNavigate={navigate} />
          </div>
        )}
      </AuthProvider>
    </ErrorBoundary>
  );
}
