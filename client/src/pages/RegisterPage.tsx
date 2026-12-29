import { LanguageSwitcher } from "@/i18n/LanguageSwitcher";
import { AuthForm } from "@/components/auth/AuthForm";
import { cn } from "@/utils/cn";

export default function RegisterPage() {
  return (
    <main
      className={cn(
        "relative isolate flex min-h-dvh",
        "items-center justify-center",
        "overflow-hidden bg-midnight",
        "px-4 py-12 sm:px-6",
      )}
    >
      <div
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute",
          "bottom-0 left-1/2 size-96",
          "-translate-x-1/2 rounded-full",
          "bg-rose-400/10 blur-[120px]",
        )}
      />

      <div className="absolute right-4 top-2 z-20"><LanguageSwitcher /></div>
      <AuthForm
        mode="register"
        className="relative z-10"
      />
    </main>
  );
}