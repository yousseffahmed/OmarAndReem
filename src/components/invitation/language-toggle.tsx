"use client";

import type { Language } from "@/i18n/language";
import { useLanguage } from "@/i18n/language-provider";

export function LanguageToggle({ target, onSwitch }: { target?: Language; onSwitch: () => void }) {
  const { language, t } = useLanguage();
  return (
    <button
      type="button"
      className="language-toggle"
      aria-label={t.switchLanguage}
      aria-disabled={Boolean(target)}
      aria-busy={Boolean(target)}
      data-active={target ?? language}
      dir="ltr"
      onClick={onSwitch}
    >
      <span className="language-indicator" aria-hidden="true" />
      <span className="language-label" lang="en" aria-hidden="true">EN</span>
      <span className="language-divider" aria-hidden="true">|</span>
      <span className="language-label" lang="ar" aria-hidden="true">عربي</span>
    </button>
  );
}
