import React, { useEffect, lazy, Suspense } from 'react';
import Hero from '../components/portfolio/Hero';
import Seo from '../components/Seo';
import { homeSeo } from '@/lib/seoData';

import { useLang } from '@/lib/LanguageContext';

const About = lazy(() => import('../components/portfolio/About'));
const Skills = lazy(() => import('../components/portfolio/Skills'));
const Experience = lazy(() => import('../components/portfolio/Experience'));
const Projects = lazy(() => import('../components/portfolio/Projects'));
const Demos = lazy(() => import('../components/portfolio/Demos'));
const GitHubStats = lazy(() => import('../components/portfolio/GitHubStats'));
const Education = lazy(() => import('../components/portfolio/Education'));
const Contact = lazy(() => import('../components/portfolio/Contact'));

export default function Home() {
  const { lang } = useLang();
  useEffect(() => {
    if (window.location.hash) {
      const id = window.location.hash.replace('#', '');
      const timer = setTimeout(() => {
        const el = document.getElementById(id);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth' });
        }
      }, 80);
      return () => clearTimeout(timer);
    }
  }, []);

  return (
    <main>
      <Seo metadata={homeSeo(lang)} />
      <Hero />
      <Suspense fallback={null}>
        <About />
        <Skills />
        <Experience />
        <Projects />
        <Demos />
        <GitHubStats />
        <Education />
        <Contact />
      </Suspense>
    </main>
  );
}
