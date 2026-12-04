"use client";

import { useEffect } from "react";
import { translations } from "@/data/i18n";
import { useMusicStore } from "@/store/useMusicStore";

export function LocalePreference() {
  const locale = useMusicStore((state) => state.locale);

  useEffect(() => {
    useMusicStore.getState().loadPreferences();
  }, []);

  useEffect(() => {
    document.documentElement.lang = locale;
    document.querySelector('meta[name="description"]')?.setAttribute("content", translations[locale].description);
  }, [locale]);

  return null;
}
