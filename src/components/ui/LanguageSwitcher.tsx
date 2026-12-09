"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { Languages } from "lucide-react";
import { LOCALES, LOCALE_COOKIE, LOCALE_LABELS, isLocale } from "@/i18n/config";
import { useI18n } from "@/i18n/client";

/** Arayüz dilini değiştirir: seçimi çereze yazar ve sayfayı sunucudan yeniler. */
export function LanguageSwitcher() {
  const { locale, m } = useI18n();
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  return (
    <label className="flex items-center gap-1.5 text-muted-foreground">
      <Languages className="h-4 w-4" aria-hidden="true" />
      <span className="sr-only">{m.common.language}</span>
      <select
        value={locale}
        disabled={isPending}
        onChange={(event) => {
          const next = event.target.value;
          if (!isLocale(next)) return;
          document.cookie = `${LOCALE_COOKIE}=${next}; path=/; max-age=31536000; samesite=lax`;
          startTransition(() => router.refresh());
        }}
        className="cursor-pointer rounded-md border border-border bg-surface px-1.5 py-1 text-xs font-medium text-foreground focus:border-primary focus:outline-none"
      >
        {LOCALES.map((option) => (
          <option key={option} value={option}>
            {LOCALE_LABELS[option]}
          </option>
        ))}
      </select>
    </label>
  );
}
