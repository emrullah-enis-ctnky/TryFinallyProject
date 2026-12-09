'use client';

import { SessionProvider } from "next-auth/react";
import { I18nProvider } from "@/i18n/client";
import type { Locale } from "@/i18n/config";

export const Providers = ({ locale, children }: { locale: Locale; children: React.ReactNode }) => {
  return (
    <SessionProvider>
      <I18nProvider locale={locale}>
        {children}
      </I18nProvider>
    </SessionProvider>
  );
};
