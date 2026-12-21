import React, { useState, useEffect } from 'react';
import {
  useLang,
  isIranianBrowserHeuristic,
  getSavedLanguagePreference,
  isBannerDismissed,
  dismissLanguageBanner,
} from '@/lib/LanguageContext';

export default function LanguageSuggestionBanner() {
  const { lang, setLang } = useLang();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (lang !== 'en') {
      setVisible(false);
      return;
    }
    if (getSavedLanguagePreference() === 'en') return;
    if (isBannerDismissed()) return;
    if (isIranianBrowserHeuristic()) {
      setVisible(true);
    }
  }, [lang]);

  if (!visible) return null;

  const handleSwitchToPersian = () => {
    setVisible(false);
    setLang('fa');
  };

  const handleDismiss = () => {
    dismissLanguageBanner();
    setVisible(false);
  };

  return (
    <aside
      dir="rtl"
      aria-label="پیشنهاد نسخه فارسی"
      className="fixed bottom-4 inset-x-4 sm:inset-x-auto sm:end-4 z-50 max-w-md rounded-xl border border-border bg-background/95 backdrop-blur-md shadow-lg px-4 py-3 text-sm text-foreground flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3"
    >
      <span className="text-muted-foreground">نسخه فارسی این وب‌سایت در دسترس است.</span>
      <div className="flex items-center gap-3 shrink-0">
        <button
          type="button"
          onClick={handleSwitchToPersian}
          className="font-semibold text-primary hover:underline focus:outline-none"
        >
          مشاهده نسخه فارسی
        </button>
        <span className="text-border" aria-hidden="true">·</span>
        <button
          type="button"
          onClick={handleDismiss}
          className="text-muted-foreground hover:text-foreground focus:outline-none"
        >
          ادامه به انگلیسی
        </button>
      </div>
    </aside>
  );
}
