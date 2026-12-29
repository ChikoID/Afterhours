import { useTranslation } from "@/i18n/translation";
import { cn } from "@/utils/cn";

export function LanguageSwitcher() {
  const { language, setLanguage, t } = useTranslation();
  return (
    <div role="group" aria-label={t("Language")} className="flex shrink-0 rounded-xl border border-white/10 bg-panel/80 p-0.5">
      {(["id", "en"] as const).map(code => (
        <button key={code} type="button" lang={code}
          aria-label={code === "id" ? "Bahasa Indonesia" : "English"}
          aria-pressed={code === language}
          className={cn("min-h-9 min-w-8 rounded-lg text-xs focus-visible:ring-2 focus-visible:ring-lavender",
            code === language ? "bg-lavender/20 text-warm-light" : "text-starlight/75 hover:text-starlight")}
          onClick={() => setLanguage(code)}>
          {code.toUpperCase()}
        </button>
      ))}
    </div>
  );
}
