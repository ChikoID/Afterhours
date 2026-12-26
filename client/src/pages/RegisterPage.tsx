import { AuthForm } from "@/components/auth/AuthForm";

import { cn } from "@/utils/cn";

export default function RegisterPage() {
  return (
    <main
      className={cn(
        "relative flex min-h-screen",
        "items-center justify-center",
        "overflow-hidden bg-[#111426]",
        "px-5 py-12",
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

      <AuthForm
        mode="register"
        className="relative z-10"
      />
    </main>
  );
}