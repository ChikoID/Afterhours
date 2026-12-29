import { useEffect, useState, type ReactNode } from "react";
import { TranslationContext, readLanguage, storageKey, translations } from "@/i18n/translation";

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguage] = useState(readLanguage);
  useEffect(() => {
    document.documentElement.lang = language;
    try {
      localStorage.setItem(storageKey, language);
    } catch {
      // The selected language still works when storage is disabled.
    }
    const description = translations[language].t("Sebuah dunia malam untuk bercerita, mengekspresikan perasaan, dan menemukan cahaya kecil dari pengalaman orang lain.");
    document.querySelectorAll<HTMLMetaElement>('meta[property="og:description"],meta[name="twitter:description"]').forEach(meta => { meta.content = description; });
    const seo = document.querySelector<HTMLMetaElement>('meta[name="description"]');
    if (seo) seo.content = language === "id"
      ? "AFTERHOURS adalah dunia malam untuk bercerita, mengekspresikan perasaan, menemukan pengalaman serupa, dan berbagi kehangatan secara anonim."
      : "AFTERHOURS is a nighttime world to tell stories, express feelings, discover similar experiences and share warmth anonymously.";
    const keywords = document.querySelector<HTMLMetaElement>('meta[name="keywords"]');
    if (keywords) keywords.content = language === "id"
      ? "AFTERHOURS, dunia virtual, cerita anonim, perasaan, lentera, heartbreak cafe, midnight square, quiet room"
      : "AFTERHOURS, virtual world, anonymous stories, feelings, lanterns, heartbreak cafe, midnight square, quiet room";
    const locale = document.querySelector<HTMLMetaElement>('meta[property="og:locale"]');
    if (locale) locale.content = language === "id" ? "id_ID" : "en_US";
  }, [language]);
  return (
    <TranslationContext.Provider value={{ ...translations[language], setLanguage }}>
      {children}
    </TranslationContext.Provider>
  );
}
