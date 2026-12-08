"use client";

import { createContext, useContext, type ReactNode } from "react";
import type { Locale } from "./config";
import { MESSAGES, type Messages } from "./messages";

const I18nContext = createContext<Locale | null>(null);

export function I18nProvider({ locale, children }: { locale: Locale; children: ReactNode }) {
  return <I18nContext.Provider value={locale}>{children}</I18nContext.Provider>;
}

/** İstemci bileşenlerinde geçerli dili ve metinleri verir. */
export function useI18n(): { locale: Locale; m: Messages } {
  const locale = useContext(I18nContext);
  if (!locale) throw new Error("useI18n, I18nProvider içinde kullanılmalı.");
  return { locale, m: MESSAGES[locale] };
}
