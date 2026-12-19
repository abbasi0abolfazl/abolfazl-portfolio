import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { translations } from './i18n';

const STORAGE_KEY = 'portfolio_lang';
const COOKIE_MAX_AGE_180D = 180 * 24 * 60 * 60; // 15552000s
const DISMISS_COOKIE_KEY = 'portfolio_lang_banner_dismissed';
const COOKIE_MAX_AGE_30D = 30 * 24 * 60 * 60; // 2592000s

function getCookie(name) {
  if (typeof document === 'undefined') return null;
  try {
    const match = document.cookie.match(new RegExp(`(?:^|; )${name}=([^;]*)`));
    return match ? decodeURIComponent(match[1]) : null;
  } catch {
    return null;
  }
}

function setSharedCookie(name, value, maxAgeSeconds) {
  if (typeof document === 'undefined' || typeof window === 'undefined') return;
  try {
    const host = window.location.hostname;
    const isProdDomain = host === 'abolfazlabbasi.com' || host.endsWith('.abolfazlabbasi.com');
    const domainPart = isProdDomain ? '; Domain=.abolfazlabbasi.com' : '';
    const securePart = window.location.protocol === 'https:' ? '; Secure' : '';
    document.cookie = `${name}=${encodeURIComponent(value)}; Path=/; Max-Age=${maxAgeSeconds}; SameSite=Lax${domainPart}${securePart}`;
  } catch {
    // Ignore cookie write failures when cookies are disabled
  }
}

export function isIranianBrowserHeuristic() {
  if (typeof window === 'undefined') return false;
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
    if (tz.includes('Tehran')) return true;
    const navLangs = navigator.languages || [navigator.language || ''];
    if (navLangs.some((l) => l && l.toLowerCase().startsWith('fa'))) return true;
  } catch {
    // Ignore Intl/navigator errors
  }
  return false;
}

export function getSavedLanguagePreference() {
  const cookieVal = getCookie(STORAGE_KEY);
  if (cookieVal === 'fa' || cookieVal === 'en') return cookieVal;
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === 'fa' || saved === 'en') return saved;
  } catch {
    // Ignore localStorage access failures
  }
  return null;
}

export function isBannerDismissed() {
  if (getCookie(DISMISS_COOKIE_KEY) === '1') return true;
  try {
    const ts = Number(localStorage.getItem(DISMISS_COOKIE_KEY) || 0);
    if (ts && Date.now() - ts < COOKIE_MAX_AGE_30D * 1000) return true;
  } catch {
    // Ignore localStorage access failures
  }
  return false;
}

export function dismissLanguageBanner() {
  setSharedCookie(DISMISS_COOKIE_KEY, '1', COOKIE_MAX_AGE_30D);
  try {
    localStorage.setItem(DISMISS_COOKIE_KEY, String(Date.now()));
  } catch {
    // Ignore localStorage access failures
  }
}

function getInitialLanguage() {
  if (typeof window === 'undefined') {
    return 'en';
  }

  const host = window.location.hostname;
  if (host === 'fa.abolfazlabbasi.com') {
    return 'fa';
  }
  if (host === 'abolfazlabbasi.com' || host === 'www.abolfazlabbasi.com') {
    return 'en';
  }

  const saved = getSavedLanguagePreference();
  if (saved) return saved;

  return isIranianBrowserHeuristic() ? 'fa' : 'en';
}

const LanguageContext = createContext({
  lang: 'en',
  dir: 'ltr',
  setLang: () => {},
  toggleLang: () => {},
  tr: (key) => key,
});

export function LanguageProvider({ children }) {
  const [lang, setLangState] = useState(getInitialLanguage);

  const dir = lang === 'fa' ? 'rtl' : 'ltr';

  // Apply DOM attributes on mount and on lang change
  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.setAttribute('lang', lang);
      document.documentElement.setAttribute('dir', dir);
    }
  }, [lang, dir]);

  const setLang = useCallback((newLang) => {
    setLangState((prev) => {
      const resolved = typeof newLang === 'function' ? newLang(prev) : newLang;
      const validLang = resolved === 'fa' ? 'fa' : 'en';
      setSharedCookie(STORAGE_KEY, validLang, COOKIE_MAX_AGE_180D);
      try {
        localStorage.setItem(STORAGE_KEY, validLang);
      } catch {}

      if (typeof window !== 'undefined') {
        const host = window.location.hostname;
        const path = `${window.location.pathname}${window.location.search}${window.location.hash}`;
        if (validLang === 'fa' && (host === 'abolfazlabbasi.com' || host === 'www.abolfazlabbasi.com')) {
          window.location.assign(`https://fa.abolfazlabbasi.com${path}`);
        } else if (validLang === 'en' && host === 'fa.abolfazlabbasi.com') {
          window.location.assign(`https://abolfazlabbasi.com${path}`);
        }
      }

      return validLang;
    });
  }, []);

  const toggleLang = useCallback(() => {
    setLang((prev) => (prev === 'fa' ? 'en' : 'fa'));
  }, [setLang]);

  const tr = useCallback((key, vars = {}) => {
    const dict = translations[lang] || translations.en;
    let str = dict[key] ?? translations.en[key] ?? key;
    if (typeof str === 'string') {
      Object.entries(vars).forEach(([k, v]) => {
        str = str.replace(new RegExp(`\\{${k}\\}`, 'g'), String(v));
      });
    }
    return str;
  }, [lang]);

  return (
    <LanguageContext.Provider value={{ lang, dir, setLang, toggleLang, tr }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLang() {
  return useContext(LanguageContext);
}
