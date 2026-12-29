import { AuthForm } from "@/components/auth/AuthForm";
import { cn } from "@/utils/cn";

export default function LoginPage() {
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
          "left-1/2 top-0 size-96",
          "-translate-x-1/2 rounded-full",
          "bg-violet-500/10 blur-[120px]",
        )}
      />

      <AuthForm
        mode="login"
        className="relative z-10"
      />
    </main>
  );
}