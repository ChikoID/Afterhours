import type { ReactNode } from "react";
import { Link } from "react-router";
import { cn } from "@/utils/cn";

type ButtonLinkProps = {
  to: string;
  children: ReactNode;
  variant?: "primary" | "secondary";
  className?: string;
};

const variants = {
  primary: "bg-warm-light text-midnight hover:bg-dusty-rose",

  secondary:
    "border border-white/20 bg-white/5 text-starlight hover:bg-white/10",
};

export default function ButtonLink({
  to,
  children,
  variant = "primary",
  className,
}: ButtonLinkProps) {
  return (
    <Link
      to={to}
      className={cn(
        "inline-flex min-h-11 min-w-0 items-center justify-center gap-2",
        "rounded-xl px-6 py-3",
        "text-center text-sm font-semibold transition-colors",
        "motion-reduce:transition-none",
        variants[variant],
        className,
      )}
    >
      {children}
    </Link>
  );
}
