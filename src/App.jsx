import { useEffect, lazy, Suspense } from 'react';
import { LazyMotion, domAnimation, MotionConfig } from 'framer-motion';
import { QueryClientProvider } from '@tanstack/react-query'
import { queryClientInstance } from '@/lib/query-client'
import { BrowserRouter as Router, Route, Routes, useLocation } from 'react-router-dom';
import PageNotFound from './lib/PageNotFound';
import { ThemeProvider } from '@/lib/ThemeContext';
import { LanguageProvider, useLang } from '@/lib/LanguageContext';

const RadixToaster = lazy(() => import("@/components/ui/toaster").then(m => ({ default: m.Toaster })));
const SonnerToaster = lazy(() => import("@/components/ui/sonner").then(m => ({ default: m.Toaster })));
const LanguageSuggestionBanner = lazy(() => import("./components/portfolio/LanguageSuggestionBanner"));

import ErrorBoundary from './components/ErrorBoundary';
import Layout from './components/portfolio/Layout';
import Home from './pages/Home';

// Heavy / secondary routes are code-split so they don't bloat the initial bundle.
const Blog = lazy(() => import('./pages/Blog'));
const BlogPost = lazy(() => import('./pages/BlogPost'));
const Demos = lazy(() => import('./pages/Demos'));
const ProjectDetail = lazy(() => import('./pages/ProjectDetail'));
const ContactPage = lazy(() => import('./pages/ContactPage'));
const LinksPage = lazy(() => import('./pages/LinksPage'));

const RouteFallback = () => (
  <div className="fixed inset-0 flex items-center justify-center bg-background">
    <div className="w-8 h-8 border-4 border-primary/20 border-t-primary rounded-full animate-spin"></div>
  </div>
);

function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
}

const AppRoutes = () => (
  <>
    <ScrollToTop />
    <Suspense fallback={<RouteFallback />}>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<Home />} />
          <Route path="/blog" element={<Blog />} />
          <Route path="/blog/:slug" element={<BlogPost />} />
          <Route path="/demos" element={<Demos />} />
          <Route path="/projects/:id" element={<ProjectDetail />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/links" element={<LinksPage />} />
        </Route>
        <Route path="*" element={<PageNotFound />} />
      </Routes>
    </Suspense>
  </>
);

function DynamicToaster() {
  const { dir } = useLang();
  return (
    <Suspense fallback={null}>
      <RadixToaster />
      <SonnerToaster
        richColors
        position={dir === 'rtl' ? 'bottom-left' : 'bottom-right'}
        dir={dir}
        closeButton
      />
    </Suspense>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <MotionConfig reducedMotion="user">
        <LazyMotion features={domAnimation}>
          <ThemeProvider>
        <LanguageProvider>
          <QueryClientProvider client={queryClientInstance}>
            <Router>
              <AppRoutes />
            </Router>
            <Suspense fallback={null}>
              <LanguageSuggestionBanner />
            </Suspense>
            <DynamicToaster />
          </QueryClientProvider>
        </LanguageProvider>
          </ThemeProvider>
        </LazyMotion>
      </MotionConfig>
    </ErrorBoundary>
  )
}

export default App