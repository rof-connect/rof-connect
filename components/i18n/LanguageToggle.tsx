"use client";

import { usePathname } from "next/navigation";
import { useTransition } from "react";
import { definirLangue } from "@/lib/i18n/actions";
import type { Locale } from "@/lib/i18n/config";

export function LanguageToggle({ locale }: { locale: Locale }) {
  const pathname = usePathname();
  const [, startTransition] = useTransition();

  function changer(nouvelle: Locale) {
    if (nouvelle === locale) return;
    startTransition(() => {
      definirLangue(nouvelle, pathname ?? "/");
    });
  }

  const base = "inline-flex min-h-11 min-w-10 items-center justify-center font-condensed text-base font-bold uppercase tracking-wide";
  const inactif = "text-rof-gris";
  const actif = "text-rof-or underline underline-offset-4";

  return (
    <div role="group" aria-label="Langue / Language" className="-my-2 flex items-center">
      <button type="button" lang="fr" aria-label="Français" aria-pressed={locale === "fr"} onClick={() => changer("fr")} className={`${base} ${locale === "fr" ? actif : inactif}`}>
        FR
      </button>
      <span aria-hidden className="text-rof-gris">/</span>
      <button type="button" lang="en" aria-label="English" aria-pressed={locale === "en"} onClick={() => changer("en")} className={`${base} ${locale === "en" ? actif : inactif}`}>
        EN
      </button>
    </div>
  );
}
